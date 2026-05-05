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

## Category Filter

The homepage displays a row of pill-shaped filter buttons: **All · Workshop · Guest Lecture · Career Panel · Social · Other**.

Clicking a pill immediately re-fetches events from `/api/events?category=<value>` and re-renders the grid. The active pill is visually highlighted (solid background). Selecting **All** removes the filter and shows every event.

```
┌─────────────────────────────────────────────────────────┐
│  [All]  [Workshop]  [Guest Lecture]  [Career Panel]      │
│  [Social]  [Other]                                       │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐                     │
│  │ 📅 May 10    │  │ 📅 May 15    │  …                  │
│  │ Workshop     │  │ Social       │                      │
│  │ Intro to ML  │  │ End-of-term  │                      │
│  └──────────────┘  └──────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

Each event card shows the title, category badge (color-coded), date, and location (if set). If no events match the selected category an empty-state message is shown. Network errors surface as a dismissible banner with a **Retry** button.

## Architecture

See [`docs/deliverables/component-e-architecture.md`](../docs/deliverables/component-e-architecture.md) for the full three-tier system diagram with data formats and error labels at each boundary.

## Testing

See [`TESTING.md`](./TESTING.md) for the Component E testing write-up (3 error scenarios, 2 assert statements, security confirmation).
