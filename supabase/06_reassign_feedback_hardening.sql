-- Changes after script 05. Run sixth. Safe to run more than once.
-- Adds: profile photos, reassigning started jobs, rating comments,
-- GPS accuracy fields, and revokes function access from signed-out users.

alter table public.profiles add column if not exists avatar_url text;

alter table public.reports add column if not exists gps_accuracy real;
alter table public.reports add column if not exists pin_moved boolean not null default false;
alter table public.reports add column if not exists rating_comment text;

alter table public.reports drop constraint if exists reports_gps_accuracy_check;
alter table public.reports add constraint reports_gps_accuracy_check
  check (gps_accuracy is null or (gps_accuracy >= 0 and gps_accuracy <= 100000));
alter table public.reports drop constraint if exists reports_rating_comment_check;
alter table public.reports add constraint reports_rating_comment_check
  check (rating_comment is null or char_length(rating_comment) <= 300);

-- timestamps; a new assignment clears acceptance, and a reassigned job loses its start time
create or replace function public.set_status_times()
returns trigger language plpgsql as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'approved' then new.approved_at = now();
    elsif new.status = 'rejected' then new.rejected_at = now();
    elsif new.status = 'cancelled' then new.cancelled_at = now();
    elsif new.status = 'assigned' then new.assigned_at = now();
    elsif new.status = 'in_progress' then new.started_at = now();
    elsif new.status = 'collected' then new.collected_at = now();
    end if;
  end if;
  if new.status = 'assigned'
     and (old.status is distinct from 'assigned' or new.assigned_to is distinct from old.assigned_to) then
    new.accepted_at := null;
    new.assigned_at := now();
    if old.status = 'in_progress' then new.started_at := null; end if;
  end if;
  return new;
end;
$$;

-- status rules: the admin may move an in-progress job back to assigned,
-- and collectors cannot touch the evaluation or feedback fields
create or replace function public.enforce_report_rules()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  r text;
begin
  if uid is null then return new; end if;
  select role into r from public.profiles where id = uid;

  if r = 'admin' then
    if new.status is distinct from old.status then
      if not (
           (old.status = 'pending'     and new.status in ('approved','rejected'))
        or (old.status = 'approved'    and new.status in ('assigned','rejected'))
        or (old.status = 'assigned'    and new.status in ('approved','in_progress'))
        or (old.status = 'in_progress' and new.status in ('collected','assigned'))
      ) then
        raise exception 'Invalid status change: % to %', old.status, new.status;
      end if;
      if new.status = 'assigned' and new.assigned_to is null then
        raise exception 'Choose a collector first';
      end if;
      if new.status = 'rejected' and coalesce(trim(new.rejection_reason), '') = '' then
        raise exception 'A rejection reason is required';
      end if;
    end if;
    return new;
  end if;

  if r = 'collector' and old.assigned_to = uid and old.status = 'assigned'
     and new.status = 'approved' and new.assigned_to is null then
    if coalesce(trim(new.decline_reason), '') = '' then
      raise exception 'Please give a reason for declining';
    end if;
    if new.user_id is distinct from old.user_id
       or new.lat is distinct from old.lat
       or new.lng is distinct from old.lng
       or new.priority is distinct from old.priority
       or new.rejection_reason is distinct from old.rejection_reason
       or new.cancel_reason is distinct from old.cancel_reason
       or new.rating is distinct from old.rating
       or new.rating_comment is distinct from old.rating_comment
       or new.gps_accuracy is distinct from old.gps_accuracy
       or new.pin_moved is distinct from old.pin_moved
       or new.proof_url is distinct from old.proof_url then
      raise exception 'You cannot change these fields';
    end if;
    return new;
  end if;

  if new.user_id is distinct from old.user_id
     or new.lat is distinct from old.lat
     or new.lng is distinct from old.lng
     or new.priority is distinct from old.priority
     or new.assigned_to is distinct from old.assigned_to
     or new.rejection_reason is distinct from old.rejection_reason
     or new.declined_by is distinct from old.declined_by
     or new.declined_at is distinct from old.declined_at
     or new.decline_reason is distinct from old.decline_reason
     or new.gps_accuracy is distinct from old.gps_accuracy
     or new.pin_moved is distinct from old.pin_moved then
    raise exception 'You cannot change these fields';
  end if;

  if r = 'collector' then
    if new.rating is distinct from old.rating
       or new.rating_comment is distinct from old.rating_comment
       or new.cancel_reason is distinct from old.cancel_reason then
      raise exception 'Collectors cannot change this';
    end if;
    if new.status is distinct from old.status then
      if old.assigned_to is distinct from uid then
        raise exception 'This job is not assigned to you';
      end if;
      if not (  (old.status = 'assigned'    and new.status = 'in_progress')
             or (old.status = 'in_progress' and new.status = 'collected')) then
        raise exception 'Invalid status change: % to %', old.status, new.status;
      end if;
      if new.status = 'in_progress' and new.accepted_at is null then
        raise exception 'Accept the job before starting it';
      end if;
      if new.status = 'collected' and new.proof_url is null then
        raise exception 'A proof photo is required';
      end if;
    end if;
  else
    if new.status is distinct from old.status then
      if not (old.user_id = uid and old.status in ('pending','approved') and new.status = 'cancelled') then
        raise exception 'You can only cancel a report that has not been assigned yet';
      end if;
      if coalesce(trim(new.cancel_reason), '') = '' then
        raise exception 'Please give a reason for cancelling';
      end if;
    end if;
  end if;
  return new;
end;
$$;

-- the collector who loses a job is told
create or replace function public.notify_reassigned()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.assigned_to is not null
     and new.assigned_to is distinct from old.assigned_to
     and old.status in ('assigned', 'in_progress')
     and new.status in ('assigned', 'approved')
     and new.declined_at is not distinct from old.declined_at then
    insert into notifications (user_id, report_id, title, body)
      values (old.assigned_to, new.id, 'Job reassigned',
              'The admin moved ' || coalesce(new.waste_type, 'a job') || ' to another collector.');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_reassigned on public.reports;
create trigger trg_notify_reassigned
  after update on public.reports
  for each row execute function public.notify_reassigned();

-- notifications: feedback now carries the resident's comment
create or replace function public.notify_report_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  lbl text := coalesce(new.waste_type, 'Waste') || coalesce(' at ' || nullif(new.address, ''), '');
begin
  if tg_op = 'INSERT' then
    insert into notifications (user_id, report_id, title, body)
      values (new.user_id, new.id, 'Report received', 'We have received your report. ' || lbl);
    insert into notifications (user_id, report_id, title, body)
      select id, new.id, 'New report submitted', lbl from profiles where role = 'admin';
    return new;
  end if;

  if new.status is distinct from old.status then
    if new.status = 'approved' and old.status = 'pending' then
      insert into notifications (user_id, report_id, title, body)
        values (new.user_id, new.id, 'Report approved', lbl);
    elsif new.status = 'rejected' then
      insert into notifications (user_id, report_id, title, body)
        values (new.user_id, new.id, 'Report rejected', 'Reason: ' || coalesce(new.rejection_reason, 'not given'));
    elsif new.status = 'assigned' then
      insert into notifications (user_id, report_id, title, body)
        values (new.assigned_to, new.id, 'New job assigned', lbl);
      insert into notifications (user_id, report_id, title, body)
        values (new.user_id, new.id, 'Collector assigned', lbl);
    elsif new.status = 'in_progress' then
      insert into notifications (user_id, report_id, title, body)
        values (new.user_id, new.id, 'Being attended to', 'A collector has started on your report. ' || lbl);
      insert into notifications (user_id, report_id, title, body)
        select id, new.id, 'Collection started', lbl from profiles where role = 'admin';
    elsif new.status = 'collected' then
      insert into notifications (user_id, report_id, title, body)
        values (new.user_id, new.id, 'Collection completed', 'Please rate the service. ' || lbl);
      insert into notifications (user_id, report_id, title, body)
        select id, new.id, 'Job collected', lbl from profiles where role = 'admin';
    end if;
  elsif new.assigned_to is distinct from old.assigned_to
        and new.assigned_to is not null and new.status = 'assigned' then
    insert into notifications (user_id, report_id, title, body)
      values (new.assigned_to, new.id, 'New job assigned', lbl);
  end if;

  if new.rating is distinct from old.rating and new.rating is not null then
    insert into notifications (user_id, report_id, title, body)
      select id, new.id, 'Feedback received',
             new.rating || ' of 5 stars for ' || lbl
               || coalesce(': ' || nullif(trim(new.rating_comment), ''), '')
      from profiles where role = 'admin';
  end if;

  return new;
end;
$$;

-- rating with an optional comment (replaces the two-argument version)
drop function if exists public.rate_report(uuid, int);

create or replace function public.rate_report(p_id uuid, p_rating int, p_comment text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be 1 to 5';
  end if;
  update public.reports
  set rating = p_rating,
      rating_comment = nullif(left(trim(coalesce(p_comment, '')), 300), '')
  where id = p_id and user_id = auth.uid() and status = 'collected' and rating is null;
  if not found then
    raise exception 'This report cannot be rated';
  end if;
end;
$$;

-- only signed-in users may call the app's functions
revoke execute on function public.count_nearby_reports(double precision, double precision, int) from public, anon;
revoke execute on function public.nearby_reports(double precision, double precision, numeric) from public, anon;
revoke execute on function public.community_stats() from public, anon;
revoke execute on function public.cancel_report(uuid, text) from public, anon;
revoke execute on function public.rate_report(uuid, int, text) from public, anon;
revoke execute on function public.reschedule_report(uuid, date, text) from public, anon;
revoke execute on function public.accept_job(uuid) from public, anon;
revoke execute on function public.decline_job(uuid, text) from public, anon;

grant execute on function public.count_nearby_reports(double precision, double precision, int) to authenticated;
grant execute on function public.nearby_reports(double precision, double precision, numeric) to authenticated;
grant execute on function public.community_stats() to authenticated;
grant execute on function public.cancel_report(uuid, text) to authenticated;
grant execute on function public.rate_report(uuid, int, text) to authenticated;
grant execute on function public.reschedule_report(uuid, date, text) to authenticated;
grant execute on function public.accept_job(uuid) to authenticated;
grant execute on function public.decline_job(uuid, text) to authenticated;
