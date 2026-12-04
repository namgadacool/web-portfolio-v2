# Supabase 7-Day Keepalive Schedule & Offline-Safe Admin Reactivation

To prevent Supabase Free Tier 7-day inactivity pauses, we run a private **Vercel Schedule** (`schedules` in `vercel.json` targeting `api/keepalive.js` via `@vercel/schedules` `handleSchedule` every 3 days) that performs a lightweight `analytics_sessions` count/HEAD query, paired with a manual ping button in **Admin Console** (`Site Status`). If the project is ever paused anyway, `api/supabase-reactivate.js` calls Supabase's Management API (`POST https://api.supabase.com/v1/projects/{ref}/restore` using `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`) and verifies caller identity via Google OAuth token inspection against `PRIMARY_ADMIN_EMAIL` / `ADMIN_EMAILS` environment variables rather than querying Postgres `admin_allowlist` (which is unreachable while the database is paused), falling back cleanly to a 1-click Supabase Dashboard link + auto-polling when `SUPABASE_ACCESS_TOKEN` is absent.

## Considered Options

- **Check `admin_allowlist` in Postgres inside `api/supabase-reactivate.js`**: Rejected because Postgres itself is offline during a 7-day pause, which would deadlock automated reactivation.
- **Public `/api/cron` endpoint with `CRON_SECRET` (`crons` in `vercel.json`)**: Rejected in favor of private `schedule/v1beta` functions via Vercel Schedules so the keepalive handler has no public internet surface or shared secret to rotate.
