# Component E - Testing Write-Up

## 2 Assert Statements

The events/Supabase pipeline assertions live in `src/app/api/events/route.ts`:

```ts
console.assert(Array.isArray(data), 'events query must return an array')
console.assert(
  (data ?? []).every((event) => event.title && event.category && event.event_date),
  'each event must have title, category, and event_date'
)
```

## 3 Error Scenario Tests

| # | What I Did | Expected | Actual |
|---|-----------|----------|--------|
| 1 | Used an invalid Supabase URL locally | Frontend shows an error banner with retry | Banner: `Unable to load events. Please try again.` |
| 2 | Requested `/api/events?category=Nonexistent` | Empty array from API and no crash | API returned `[]`; UI can show the empty state |
| 3 | Removed `SUPABASE_SERVICE_ROLE_KEY` locally | API returns a server error and frontend shows error banner | Frontend showed the retryable error banner |

## Security Check

- `SUPABASE_SERVICE_ROLE_KEY` is stored in `.env.local` and is not committed.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are client-safe values.
- `.env.local` is ignored by git.
- No API keys are hardcoded in source files.
