# Database

PostgreSQL on Supabase. Scripts are in [`supabase/`](../supabase/README.md).

## Entity relationships

The diagram shows the main columns. The tables below list every column.

```mermaid
erDiagram
    PROFILES ||--o{ REPORTS : "files (user_id)"
    PROFILES ||--o{ REPORTS : "is assigned (assigned_to)"
    PROFILES ||--o{ NOTIFICATIONS : receives
    REPORTS ||--o{ NOTIFICATIONS : causes
    PROFILES {
        uuid id PK
        text name
        text phone
        text role
        text avatar_url
        timestamptz created_at
    }
    REPORTS {
        uuid id PK
        uuid user_id FK
        uuid assigned_to FK
        text waste_type
        text status
        text priority
        float lat
        float lng
        text address
        text photo_url
        text proof_url
        smallint rating
        date preferred_date
        timestamptz created_at
    }
    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        uuid report_id FK
        text title
        boolean read
        timestamptz created_at
    }
```

## Tables

### `profiles`

| Column | Notes |
|---|---|
| `id` | Primary key, references `auth.users`, deleted with the user |
| `name`, `avatar_url` | Display name and profile photo URL |
| `phone` | International format, checked against `^\+[0-9]{8,15}$` |
| `role` | `citizen` (default), `collector` or `admin`. The app shows `citizen` as Resident |
| `created_at` | |

### `reports`

| Group | Columns |
|---|---|
| Owner | `id`, `user_id` (defaults to the signed-in user, deleted with them) |
| Waste | `waste_type`, `quantity` (up to 40 characters), `description`, `priority` (`normal` or `urgent`) |
| Place | `lat`, `lng`, `address`, `gps_accuracy` (metres, from the best GPS reading), `pin_moved` |
| Photos | `photo_url`, `proof_url` |
| Workflow | `status`, `assigned_to` (cleared if the collector is deleted), `rating` (1 to 5), `rating_comment` (up to 300 characters) |
| Reasons | `rejection_reason`, `cancel_reason`, `decline_reason`, `declined_by` |
| Scheduling | `preferred_date`, `preferred_slot` (`morning`, `afternoon` or `evening`) |
| Timestamps | `created_at`, `approved_at`, `rejected_at`, `cancelled_at`, `assigned_at`, `accepted_at`, `declined_at`, `started_at`, `collected_at` |

`status` is one of `pending`, `approved`, `assigned`, `in_progress`, `collected`, `rejected`, `cancelled`.

### `notifications`

`id`, `user_id`, `report_id`, `title`, `body`, `read`, `created_at`.

## Triggers

| Trigger | When | What it does |
|---|---|---|
| `on_auth_user_created` | After a user signs up | Creates a citizen profile with the name and phone from sign-up |
| `trg_priority` | Before a report is inserted | Marks hazardous waste as urgent |
| `trg_check_date` | Before a report is inserted | Rejects a preferred date in the past |
| `trg_status_times` | Before a report is updated | Stamps each status change, and clears acceptance when a job is reassigned |
| `trg_enforce_rules` | Before a report is updated | Decides who may change what, and which status moves are valid |
| `trg_notify` | After insert or update | Creates notifications for the resident, collector and admins |
| `trg_notify_cancel`, `trg_notify_response`, `trg_notify_reassigned` | After update | Notify admins of cancellations, accepts and declines, and tell a collector their job was moved |

## Functions (RPC)

| Function | Purpose |
|---|---|
| `cancel_report(id, reason)` | Resident cancels while the report is received or approved |
| `rate_report(id, rating, comment)` | Resident rates a collected report once, with an optional comment |
| `reschedule_report(id, date, slot)` | Resident changes the preferred date |
| `accept_job(id)`, `decline_job(id, reason)` | Collector responds to an assignment |
| `count_nearby_reports(lat, lng, meters)` | Duplicate check, returns a count |
| `nearby_reports(lat, lng, km)` | Nearby map, returns approximate rows |
| `community_stats()` | Totals for the resident home screen |
| `get_my_role()` | Helper used by the security policies |

All except `get_my_role` can be run by signed-in users only.

## Row Level Security

| Table | Policy | Rule |
|---|---|---|
| `profiles` | read own | A user reads their own row |
| | admin read all | Admins read every profile |
| | update own | A user edits their own row but cannot change `role` |
| | admin update | Admins edit any profile |
| `reports` | citizen insert, read own | Residents create and read their own reports |
| | collector read, update assigned | Collectors read and update jobs assigned to them, within the trigger rules |
| | admin all | Admins have full access, within the trigger rules |
| `notifications` | read own | A user reads their own notifications |
| | mark own read | A user may change only the `read` column |

Notifications can be inserted only by triggers.

## Indexes and realtime

Indexes on `reports (user_id)`, `reports (assigned_to)`, `reports (status)` and `notifications (user_id, read, created_at desc)`. The `reports` and `notifications` tables are in the realtime publication, and `reports` uses full replica identity so updates carry the old status.

## Storage

Bucket `waste-photos`, public for reading. A signed-in user can upload and delete only inside a folder named after their own user ID.

## Applying the scripts

Run `supabase/01_schema.sql` to `06_reassign_feedback_hardening.sql` in order on a new project.

**Script 06** adds profile photos, reassignment of started jobs, rating comments, GPS accuracy fields, and removes function access from signed-out users.

## Deleting accounts

Delete a user in the Supabase dashboard under Authentication, Users. Their profile, notifications and reports are removed with them. A collector's unfinished jobs should be returned to `approved` first, or they stay stuck.
