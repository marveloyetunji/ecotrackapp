# Security

## Model

Security does not depend on the interface. Every rule is enforced in PostgreSQL, so a person who bypasses the app and calls the API directly meets the same limits.

## Authentication

Supabase Auth with email and password. Sessions are JWTs kept by the Supabase client. Passwords are hashed by Supabase and never handled by this code. New accounts are always residents. Collector and admin roles are granted only by an admin.

## Authorisation

Row Level Security is enabled on `profiles`, `reports` and `notifications`. Policies are listed in [DATABASE.md](DATABASE.md). On top of them, a trigger decides which fields each role may change and which status moves are valid:

- A resident can change nothing on a report except by cancelling through `cancel_report`, rating through `rate_report`, or rescheduling through `reschedule_report`.
- A collector can only respond to, start and complete jobs assigned to them. A job cannot be started before it is accepted, and it cannot be completed without a proof photo.
- An admin can make only the valid status moves, must give a reason to reject, and must choose a collector to assign.
- Position, owner and priority cannot be edited after a report is created.

## Functions

Every function the app calls is executable by signed-in users only. Signed-out visitors cannot run them, which stops anonymous probing of report locations.

## Storage

Uploads are limited to the user's own folder. Photos are readable by anyone who has the link.

## Secrets

Only the Supabase **publishable** key and optional map and geocoder keys are used in the browser, and they are designed to be public. No secret or service-role key appears in the code, in the repository or in the build. Account deletion is done from the Supabase dashboard for this reason.

## Privacy

- The nearby map returns approximate positions only, with no photos, names or addresses.
- A resident's phone number is visible to admins only.
- Collectors cannot see a resident's contact details.

## Checking it yourself

In the Supabase SQL Editor:

```sql
select tablename, rowsecurity from pg_tables where schemaname = 'public';
select tablename, policyname, cmd from pg_policies where schemaname = 'public' order by 1, 2;
```

Every table should show `rowsecurity = true`. Also run Advisors, then Security in the dashboard. Trigger functions and `get_my_role` may still be listed, by design.

## Known gaps

- Public photo links, so photos are not private.
- The 100 m completion check runs in the app, and could be bypassed by a modified client.
- No rate limiting on report creation.
- Email confirmation is off in the demo.
- Phone numbers are not verified.
