# GIX Events Browser

Browse upcoming GIX events from the shared Supabase `events` table with category filtering and frontend error handling.

## Getting Started

```bash
npm install
npm run dev -- --port 3001
```

Open http://localhost:3001.

## Environment

Create `.env.local` with the shared Supabase project values:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Seed sample events:

```bash
npm run seed
```
