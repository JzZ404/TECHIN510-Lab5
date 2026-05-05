# Component E — Testing Write-Up

## 2 Assert Statements

The events/Supabase pipeline assertions live in `src/app/api/events/route.ts` (lines 28–32):

```ts
console.assert(Array.isArray(data), 'events query must return an array')
console.assert(
  (data ?? []).every((event) => event.title && event.category && event.event_date),
  'each event must have title, category, and event_date'
)
```

Both run on every successful Supabase response. If either fires, the assertion message appears in the server console while the client still receives valid JSON (the assertions are guards for developer feedback, not user-visible errors).

---

## 3 Error / Failure Scenario Tests

| # | What I Did | Expected | Actual |
|---|-----------|----------|--------|
| 1 | Set `NEXT_PUBLIC_SUPABASE_URL` to a bogus URL (`https://invalid.supabase.co`) in `.env.local` and loaded the page | Frontend shows a red error banner with a Retry button; no crash | Banner appeared: `Unable to load events. Please try again.` with a working Retry button |
| 2 | Clicked the **Workshop** filter pill while the dev server was stopped (simulating a network failure mid-session) | Changing categories triggers a new fetch; network error should surface the error banner | Error banner appeared immediately after selecting Workshop; Retry re-fetched and restored events when server was back |
| 3 | Removed `SUPABASE_SERVICE_ROLE_KEY` from `.env.local` and restarted the server | API route should fail to authenticate with Supabase and return HTTP 500; frontend shows error banner | Supabase SDK returned an error object; API route returned `{ error: 'Failed to fetch events' }` with status 500; frontend showed the retryable error banner |

---

## Security Confirmation

| Item | Status |
|------|--------|
| `SUPABASE_SERVICE_ROLE_KEY` | Stored in `.env.local`; **never committed** (`.gitignore` covers `.env*.local`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Client-safe — only identifies the project, no write access |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client-safe — Supabase RLS controls what anon key can read |
| Source files | Grepped — zero API keys or secrets hardcoded in `src/` |
| `.env.local` in git | Confirmed absent: `git ls-files .env.local` returns nothing |

The service role key is only imported in `src/lib/supabase.ts` on the server side; it is never bundled into the browser JS.
