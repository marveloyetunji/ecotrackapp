-- Totals shown to signed-out visitors on the Welcome screen. Counts only.
create or replace function public.public_stats()
returns json
language sql
security definer
set search_path = public
stable
as $$
  select json_build_object(
    'active',         (select count(*) from reports where status in ('pending','approved','assigned','in_progress')),
    'resolved',       (select count(*) from reports where status = 'collected'),
    'cleared_week',   (select count(*) from reports where status = 'collected' and collected_at >= now() - interval '7 days'),
    'created_week',   (select count(*) from reports where status <> 'cancelled' and created_at >= now() - interval '7 days'),
    'responded_week', (select count(*) from reports where status not in ('cancelled','pending') and created_at >= now() - interval '7 days')
  );
$$;

revoke execute on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated;
