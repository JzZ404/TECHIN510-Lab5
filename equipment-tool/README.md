# GIX Equipment Return Tool

Internal Next.js + Supabase tool for cleaning returned-equipment CSVs before BlueTally import.

## Why This Stack

I chose Next.js + Supabase because staff need a persistent shared workflow: uploads, cleaned item records, review overrides, and export history all need to survive across sessions.

## Features

- Upload CSV files with `asset_id` and `product_name` or `Description` columns.
- Shorten long product names server-side with OpenAI.
- Manually edit cleaned names during review.
- Classify equipment as `IT` or `MKSP` with keyword rules.
- Track item status as `received`, `damaged`, `missing`, `needs repair`, or `retired`.
- Review each import and override routing when needed.
- Export BlueTally-ready CSV files.
- View previous imports from Supabase.

## Data Schema

Tables are defined in `../supabase/schema.sql`.

`imports`

- `id`: UUID primary key
- `filename`: uploaded CSV filename
- `row_count`: number of valid parsed rows
- `created_at`: import timestamp

`equipment_items`

- `id`: UUID primary key
- `import_id`: foreign key to `imports.id`
- `original_name`: raw CSV product name
- `cleaned_name`: OpenAI-shortened name or fallback truncation
- `routing`: automatic route, `MKSP` or `IT`
- `override_routing`: optional staff override, `MKSP` or `IT`
- `needs_review`: true when OpenAI fallback or output cleanup needs review
- `item_status`: item return status, default `received`
- `asset_id`: optional BlueTally asset ID
- `created_at`: row timestamp

## Environment

Create `.env.local` in this folder:

```bash
OPENAI_API_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

`OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are used only from server-side API routes.

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## API Contract Tests

See `TESTING.md` for Component D validation results and runtime assert locations.

## Responsive Check

Checked at iPhone-width layout. The review/history tables use horizontal scrolling so staff can still inspect long product names and routing controls on narrow screens. The upload form and primary buttons remain tappable at phone width.

## Deployment

Set the same environment variables in Vercel before deploying. Confirm `.env.local` is not committed and no secrets are hardcoded in source files.
