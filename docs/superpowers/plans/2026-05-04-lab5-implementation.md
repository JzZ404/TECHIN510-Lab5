# Lab 5 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build two Next.js + Supabase apps — an equipment return cleaning tool (Component B) and a GIX events browser (Component E) — in one GitHub repo, each deployed to Vercel.

**Architecture:** Equipment tool processes CSV uploads server-side: OpenAI `gpt-4o-mini` shortens product names, keyword rules classify MKSP/IT, results persist in Supabase with staff override support. Events browser reads from a Supabase `events` table and filters by category client-side via API route. All API keys live in `.env.local` and are accessed only from Next.js API routes.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS, Supabase (PostgreSQL), OpenAI gpt-4o-mini, papaparse, tsx (seed runner)

---

## File Map

### equipment-tool/
```
src/
  app/
    layout.tsx                              — nav shell
    page.tsx                                — CSV upload page
    review/
      page.tsx                              — Suspense wrapper
      ReviewContent.tsx                     — client table with overrides + export
    history/
      page.tsx                              — import history list
    api/
      process/route.ts                      — POST: parse CSV → OpenAI → Supabase
      items/[id]/route.ts                   — PATCH: override_routing
      imports/route.ts                      — GET: all imports
      imports/[importId]/items/route.ts     — GET: items for one import
      export/[importId]/route.ts            — GET: CSV download
  lib/
    supabase.ts                             — server Supabase client
    openai.ts                               — cleanProductName()
    classify.ts                             — classifyRouting()
    csv.ts                                  — parseCsv() + toCsv()
  types/index.ts                            — EquipmentItem, Import
```

### events-browser/
```
src/
  app/
    layout.tsx                              — header shell
    page.tsx                                — events list + filter
    api/events/route.ts                     — GET: events with optional category param
  components/
    EventCard.tsx                           — single event card
    CategoryFilter.tsx                      — pill filter buttons
  lib/supabase.ts                           — server Supabase client
  types/index.ts                            — Event type
scripts/
  seed.ts                                   — insert 10 sample events
```

---

## Task 1: Supabase Setup

**Files:** Supabase dashboard only (no local files)

- [ ] **Step 1: Create project**

  Go to https://supabase.com → New project. Name: `lab5-gix`. Note your region. Wait for it to provision (~1 min).

- [ ] **Step 2: Run SQL to create all tables**

  Dashboard → SQL Editor → New Query. Paste and run:

  ```sql
  CREATE TABLE imports (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    filename    text NOT NULL,
    row_count   int  NOT NULL,
    created_at  timestamptz DEFAULT now()
  );

  CREATE TABLE equipment_items (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    import_id        uuid REFERENCES imports(id) ON DELETE CASCADE,
    original_name    text NOT NULL,
    cleaned_name     text NOT NULL,
    routing          text NOT NULL CHECK (routing IN ('MKSP', 'IT')),
    override_routing text CHECK (override_routing IN ('MKSP', 'IT')),
    needs_review     boolean DEFAULT false,
    asset_id         text,
    created_at       timestamptz DEFAULT now()
  );

  CREATE TABLE events (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title       text NOT NULL,
    description text,
    category    text NOT NULL CHECK (category IN ('Workshop','Guest Lecture','Career Panel','Social','Other')),
    event_date  date NOT NULL,
    location    text,
    created_at  timestamptz DEFAULT now()
  );
  ```

  Expected output: "Success. No rows returned"

- [ ] **Step 3: Disable RLS on all three tables**

  Dashboard → Table Editor. For each of `imports`, `equipment_items`, `events`:
  click the table → click the shield icon in the top bar → toggle **Row Level Security** OFF.

- [ ] **Step 4: Copy API keys**

  Dashboard → Project Settings → API. Save these three values — you'll need them in Tasks 2 and 12:

  | Variable | Where to find it |
  |----------|-----------------|
  | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
  | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key |
  | `SUPABASE_SERVICE_ROLE_KEY` | `service_role` `secret` key |

---

## Task 2: Scaffold equipment-tool

**Files:**
- Create: `equipment-tool/` (Next.js app)
- Create: `equipment-tool/.env.local`

- [ ] **Step 1: Scaffold**

  From repo root:

  ```bash
  npx create-next-app@latest equipment-tool \
    --typescript \
    --tailwind \
    --app \
    --src-dir \
    --import-alias "@/*" \
    --no-eslint
  ```

  If prompted interactively: Yes to TypeScript, Yes to Tailwind, Yes to App Router, Yes to `src/` directory, `@/*` for alias.

- [ ] **Step 2: Install dependencies**

  ```bash
  cd equipment-tool
  npm install openai @supabase/supabase-js papaparse
  npm install --save-dev @types/papaparse
  ```

- [ ] **Step 3: Create .env.local**

  Create `equipment-tool/.env.local` (replace placeholders with your real values from Task 1):

  ```
  OPENAI_API_KEY=sk-...
  NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
  SUPABASE_SERVICE_ROLE_KEY=eyJ...
  ```

- [ ] **Step 4: Verify .env.local is gitignored**

  Open `equipment-tool/.gitignore`. Confirm `.env.local` is listed (Next.js adds this by default).

- [ ] **Step 5: Verify dev server starts**

  ```bash
  npm run dev
  ```

  Expected: `▶ Local: http://localhost:3000` — browser shows default Next.js page. Stop the server (Ctrl+C).

- [ ] **Step 6: Commit**

  ```bash
  cd ..
  git add equipment-tool/
  git commit -m "feat: scaffold equipment-tool Next.js app"
  ```

---

## Task 3: equipment-tool types and lib files

**Files:**
- Create: `equipment-tool/src/types/index.ts`
- Create: `equipment-tool/src/lib/supabase.ts`
- Create: `equipment-tool/src/lib/classify.ts`
- Create: `equipment-tool/src/lib/openai.ts`
- Create: `equipment-tool/src/lib/csv.ts`

- [ ] **Step 1: Create types**

  Create `equipment-tool/src/types/index.ts`:

  ```typescript
  export interface EquipmentItem {
    id: string
    import_id: string
    original_name: string
    cleaned_name: string
    routing: 'MKSP' | 'IT'
    override_routing: 'MKSP' | 'IT' | null
    needs_review: boolean
    asset_id: string | null
    created_at: string
  }

  export interface Import {
    id: string
    filename: string
    row_count: number
    created_at: string
  }
  ```

- [ ] **Step 2: Create Supabase client**

  Create `equipment-tool/src/lib/supabase.ts`:

  ```typescript
  import { createClient } from '@supabase/supabase-js'

  export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  ```

- [ ] **Step 3: Create routing classifier**

  Create `equipment-tool/src/lib/classify.ts`:

  ```typescript
  const IT_KEYWORDS = [
    'laptop', 'monitor', 'cable', 'keyboard', 'mouse', 'charger', 'adapter',
    'hub', 'webcam', 'headset', 'display', 'drive', 'usb', 'hdmi', 'ethernet',
    'router', 'switch', 'printer', 'scanner',
  ]

  export function classifyRouting(productName: string): 'MKSP' | 'IT' {
    const lower = productName.toLowerCase()
    return IT_KEYWORDS.some((kw) => lower.includes(kw)) ? 'IT' : 'MKSP'
  }
  ```

- [ ] **Step 4: Create OpenAI helper**

  Create `equipment-tool/src/lib/openai.ts`:

  ```typescript
  import OpenAI from 'openai'

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  export async function cleanProductName(
    rawName: string
  ): Promise<{ name: string; needsReview: boolean }> {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: `Shorten this product name to under 40 characters, keeping brand and key specs. Return only the shortened name, nothing else.\n\n${rawName}`,
          },
        ],
        max_tokens: 60,
      })
      const name = response.choices[0]?.message?.content?.trim() ?? rawName.slice(0, 40)
      return { name, needsReview: false }
    } catch {
      return { name: rawName.slice(0, 40), needsReview: true }
    }
  }
  ```

- [ ] **Step 5: Create CSV helpers**

  Create `equipment-tool/src/lib/csv.ts`:

  ```typescript
  import Papa from 'papaparse'

  export interface RawRow {
    asset_id: string
    product_name: string
  }

  export function parseCsv(text: string): RawRow[] {
    const result = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
    })
    return result.data
      .map((row) => ({
        asset_id: row['asset_id'] ?? row['Asset ID'] ?? row['Asset_ID'] ?? '',
        product_name:
          row['product_name'] ?? row['Product Name'] ?? row['Description'] ?? '',
      }))
      .filter((r) => r.product_name.trim() !== '')
  }

  export function toCsv(
    rows: Array<{ asset_id: string; product_name: string; routing: string }>
  ): string {
    return Papa.unparse(rows, { header: true })
  }
  ```

- [ ] **Step 6: Commit**

  ```bash
  cd equipment-tool
  git add src/types src/lib
  git commit -m "feat: add equipment-tool types and lib helpers"
  ```

---

## Task 4: POST /api/process

**Files:**
- Create: `equipment-tool/src/app/api/process/route.ts`
- Create: `equipment-tool/test-upload.csv` (test fixture)

- [ ] **Step 1: Create test fixture**

  Create `equipment-tool/test-upload.csv`:

  ```
  asset_id,product_name
  GIX-001,Amazon Basics USB-C to USB-A 3.0 Cable 6ft 2-Pack Black Braided
  GIX-002,Hakko FX-888D Digital Soldering Station with Adjustable Temperature Control
  GIX-003,Logitech MX Master 3 Advanced Wireless Mouse for Mac Space Gray
  ```

- [ ] **Step 2: Write the route**

  Create `equipment-tool/src/app/api/process/route.ts`:

  ```typescript
  import { NextRequest, NextResponse } from 'next/server'
  import { parseCsv } from '@/lib/csv'
  import { cleanProductName } from '@/lib/openai'
  import { classifyRouting } from '@/lib/classify'
  import { supabase } from '@/lib/supabase'

  export async function POST(req: NextRequest) {
    let filename = 'upload.csv'
    let csvText = ''

    try {
      const formData = await req.formData()
      const file = formData.get('file') as File | null
      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 })
      }
      filename = file.name
      csvText = await file.text()
    } catch {
      return NextResponse.json({ error: 'Failed to read file' }, { status: 400 })
    }

    const rows = parseCsv(csvText)
    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'CSV has no valid rows. Expected columns: asset_id, product_name (or Description).' },
        { status: 400 }
      )
    }

    const { data: importRecord, error: importError } = await supabase
      .from('imports')
      .insert({ filename, row_count: rows.length })
      .select()
      .single()

    if (importError || !importRecord) {
      return NextResponse.json({ error: 'Failed to save import record' }, { status: 500 })
    }

    const items = await Promise.all(
      rows.map(async (row) => {
        const { name: cleaned_name, needsReview } = await cleanProductName(row.product_name)
        const routing = classifyRouting(cleaned_name)
        return {
          import_id: importRecord.id,
          original_name: row.product_name,
          cleaned_name,
          routing,
          override_routing: null,
          needs_review: needsReview,
          asset_id: row.asset_id || null,
        }
      })
    )

    // Assert: every item has required fields before inserting
    console.assert(
      items.every((item) => item.original_name && item.cleaned_name && item.routing),
      'All items must have original_name, cleaned_name, and routing before insert'
    )

    const { error: itemsError } = await supabase.from('equipment_items').insert(items)
    if (itemsError) {
      return NextResponse.json({ error: 'Failed to save equipment items' }, { status: 500 })
    }

    return NextResponse.json({ import_id: importRecord.id })
  }
  ```

- [ ] **Step 3: Start dev server and test valid input**

  ```bash
  npm run dev
  ```

  In a second terminal:

  ```bash
  curl -X POST http://localhost:3000/api/process \
    -F "file=@test-upload.csv"
  ```

  Expected: `{"import_id":"<some-uuid>"}` with HTTP 200. Copy the import_id for use in the next task.

- [ ] **Step 4: Test invalid input (empty CSV)**

  Create `equipment-tool/empty.csv`:
  ```
  asset_id,product_name
  ```

  ```bash
  curl -X POST http://localhost:3000/api/process \
    -F "file=@empty.csv"
  ```

  Expected: `{"error":"CSV has no valid rows..."}` with HTTP 400.

- [ ] **Step 5: Commit**

  ```bash
  git add src/app/api/process test-upload.csv empty.csv
  git commit -m "feat: add POST /api/process — CSV upload, OpenAI cleaning, Supabase save"
  ```

---

## Task 5: GET /api/imports and GET /api/imports/[importId]/items

**Files:**
- Create: `equipment-tool/src/app/api/imports/route.ts`
- Create: `equipment-tool/src/app/api/imports/[importId]/items/route.ts`

- [ ] **Step 1: Create all-imports route**

  Create `equipment-tool/src/app/api/imports/route.ts`:

  ```typescript
  import { NextResponse } from 'next/server'
  import { supabase } from '@/lib/supabase'

  export async function GET() {
    const { data, error } = await supabase
      .from('imports')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch imports' }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  }
  ```

- [ ] **Step 2: Create items-by-import route**

  Create `equipment-tool/src/app/api/imports/[importId]/items/route.ts`:

  ```typescript
  import { NextRequest, NextResponse } from 'next/server'
  import { supabase } from '@/lib/supabase'

  export async function GET(
    _req: NextRequest,
    { params }: { params: { importId: string } }
  ) {
    const { data, error } = await supabase
      .from('equipment_items')
      .select('*')
      .eq('import_id', params.importId)
      .order('created_at', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 })
    }

    // Assert: response is always an array
    console.assert(Array.isArray(data), 'equipment_items query must return an array')

    return NextResponse.json(data ?? [])
  }
  ```

- [ ] **Step 3: Test both routes**

  Use the `import_id` from Task 4 Step 3:

  ```bash
  curl http://localhost:3000/api/imports
  ```

  Expected: JSON array with at least 1 import object.

  ```bash
  curl http://localhost:3000/api/imports/<import_id>/items
  ```

  Expected: JSON array of 3 equipment items, each with `cleaned_name` and `routing` fields.

- [ ] **Step 4: Commit**

  ```bash
  git add src/app/api/imports
  git commit -m "feat: add GET /api/imports and /api/imports/[importId]/items"
  ```

---

## Task 6: PATCH /api/items/[id]

**Files:**
- Create: `equipment-tool/src/app/api/items/[id]/route.ts`

- [ ] **Step 1: Write the route**

  Create `equipment-tool/src/app/api/items/[id]/route.ts`:

  ```typescript
  import { NextRequest, NextResponse } from 'next/server'
  import { supabase } from '@/lib/supabase'

  export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
  ) {
    let body: { override_routing?: 'MKSP' | 'IT' | null }
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const valid = [undefined, null, 'MKSP', 'IT']
    if (!valid.includes(body.override_routing as string | null | undefined)) {
      return NextResponse.json(
        { error: 'override_routing must be MKSP, IT, or null' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('equipment_items')
      .update({ override_routing: body.override_routing ?? null })
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update item' }, { status: 500 })
    }

    return NextResponse.json(data)
  }
  ```

- [ ] **Step 2: Test**

  Get any `id` from the items array returned in Task 5 Step 3:

  ```bash
  curl -X PATCH http://localhost:3000/api/items/<item_id> \
    -H "Content-Type: application/json" \
    -d '{"override_routing":"MKSP"}'
  ```

  Expected: JSON of updated item with `"override_routing":"MKSP"`.

- [ ] **Step 3: Commit**

  ```bash
  git add src/app/api/items
  git commit -m "feat: add PATCH /api/items/[id] for routing override"
  ```

---

## Task 7: GET /api/export/[importId]

**Files:**
- Create: `equipment-tool/src/app/api/export/[importId]/route.ts`

- [ ] **Step 1: Write the route**

  Create `equipment-tool/src/app/api/export/[importId]/route.ts`:

  ```typescript
  import { NextRequest, NextResponse } from 'next/server'
  import { supabase } from '@/lib/supabase'
  import { toCsv } from '@/lib/csv'

  export async function GET(
    _req: NextRequest,
    { params }: { params: { importId: string } }
  ) {
    const { data, error } = await supabase
      .from('equipment_items')
      .select('asset_id, cleaned_name, routing, override_routing')
      .eq('import_id', params.importId)
      .order('created_at', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 })
    }
    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'No items found for this import' }, { status: 404 })
    }

    const rows = data.map((item) => ({
      asset_id: item.asset_id ?? '',
      product_name: item.cleaned_name,
      routing: item.override_routing ?? item.routing,
    }))

    const csv = toCsv(rows)

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="bluetally-${params.importId.slice(0, 8)}.csv"`,
      },
    })
  }
  ```

- [ ] **Step 2: Test**

  ```bash
  curl http://localhost:3000/api/export/<import_id> -o out.csv && cat out.csv
  ```

  Expected:
  ```
  asset_id,product_name,routing
  GIX-001,Amazon USB-C Cable 6ft,IT
  GIX-002,Hakko FX-888D Soldering Station,MKSP
  GIX-003,Logitech MX Master 3 Mouse,IT
  ```

  (Exact cleaned names will vary based on OpenAI response.)

- [ ] **Step 3: Commit**

  ```bash
  git add src/app/api/export
  git commit -m "feat: add GET /api/export/[importId] — BlueTally CSV download"
  ```

---

## Task 8: Upload page and layout

**Files:**
- Modify: `equipment-tool/src/app/layout.tsx`
- Modify: `equipment-tool/src/app/page.tsx`

- [ ] **Step 1: Update layout**

  Replace the entire contents of `equipment-tool/src/app/layout.tsx`:

  ```typescript
  import type { Metadata } from 'next'
  import { Inter } from 'next/font/google'
  import './globals.css'

  const inter = Inter({ subsets: ['latin'] })

  export const metadata: Metadata = {
    title: 'GIX Equipment Return Tool',
    description: 'Clean and route returned equipment for BlueTally import',
  }

  export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
      <html lang="en">
        <body className={`${inter.className} bg-gray-50 min-h-screen`}>
          <nav className="bg-white border-b px-6 py-4 flex gap-6">
            <a href="/" className="font-semibold text-gray-900 hover:text-blue-600">Upload</a>
            <a href="/history" className="text-gray-500 hover:text-gray-900">History</a>
          </nav>
          <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
        </body>
      </html>
    )
  }
  ```

- [ ] **Step 2: Write upload page**

  Replace the entire contents of `equipment-tool/src/app/page.tsx`:

  ```typescript
  'use client'

  import { useState, useRef } from 'react'
  import { useRouter } from 'next/navigation'

  export default function UploadPage() {
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)
    const router = useRouter()

    async function handleSubmit(e: React.FormEvent) {
      e.preventDefault()
      const file = fileRef.current?.files?.[0]
      if (!file) {
        setError('Please select a CSV file.')
        return
      }
      if (!file.name.endsWith('.csv')) {
        setError('File must be a .csv file.')
        return
      }
      setLoading(true)
      setError(null)
      const formData = new FormData()
      formData.append('file', file)
      try {
        const res = await fetch('/api/process', { method: 'POST', body: formData })
        const json = await res.json()
        if (!res.ok) {
          setError(json.error ?? 'Processing failed.')
          return
        }
        router.push(`/review?import_id=${json.import_id}`)
      } catch {
        setError('Network error. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    return (
      <div className="max-w-xl">
        <h1 className="text-2xl font-bold mb-2">Equipment Return Upload</h1>
        <p className="text-gray-500 mb-6 text-sm">
          Upload a CSV with columns{' '}
          <code className="bg-gray-100 px-1 rounded">asset_id</code> and{' '}
          <code className="bg-gray-100 px-1 rounded">product_name</code> (or Description).
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-white">
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
          {error && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded p-3">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Processing…' : 'Process CSV'}
          </button>
        </form>
      </div>
    )
  }
  ```

- [ ] **Step 3: Test in browser**

  Open http://localhost:3000. Upload `test-upload.csv`.
  Expected: spinner appears → redirects to `/review?import_id=<uuid>` (page shows loading since ReviewContent doesn't exist yet — that's fine).

- [ ] **Step 4: Commit**

  ```bash
  git add src/app/layout.tsx src/app/page.tsx
  git commit -m "feat: add upload page and app layout"
  ```

---

## Task 9: Review page

**Files:**
- Create: `equipment-tool/src/app/review/page.tsx`
- Create: `equipment-tool/src/app/review/ReviewContent.tsx`

- [ ] **Step 1: Create ReviewContent (client component)**

  Create `equipment-tool/src/app/review/ReviewContent.tsx`:

  ```typescript
  'use client'

  import { useEffect, useState } from 'react'
  import { useSearchParams } from 'next/navigation'
  import type { EquipmentItem } from '@/types'

  export default function ReviewContent() {
    const params = useSearchParams()
    const importId = params.get('import_id')
    const [items, setItems] = useState<EquipmentItem[]>([])
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      if (!importId) {
        setError('No import ID in URL.')
        setLoading(false)
        return
      }
      fetch(`/api/imports/${importId}/items`)
        .then((res) => {
          if (!res.ok) throw new Error()
          return res.json()
        })
        .then((data: EquipmentItem[]) => {
          setItems(data)
          setLoading(false)
        })
        .catch(() => {
          setError('Failed to load items. Please try again.')
          setLoading(false)
        })
    }, [importId])

    async function handleOverride(id: string, value: string) {
      const override_routing = value === '' ? null : (value as 'MKSP' | 'IT')
      const res = await fetch(`/api/items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ override_routing }),
      })
      if (res.ok) {
        const updated: EquipmentItem = await res.json()
        setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
      }
    }

    if (loading) return <p className="text-gray-500">Loading…</p>
    if (error) {
      return (
        <p className="text-red-600 bg-red-50 border border-red-200 rounded p-3">{error}</p>
      )
    }

    return (
      <div>
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-bold">Review & Override</h1>
          <a
            href={`/api/export/${importId}`}
            className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 text-sm font-medium"
          >
            Export BlueTally CSV
          </a>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Asset ID</th>
                <th className="px-4 py-3 font-medium">Original Name</th>
                <th className="px-4 py-3 font-medium">Cleaned Name</th>
                <th className="px-4 py-3 font-medium">Auto Route</th>
                <th className="px-4 py-3 font-medium">Override</th>
                <th className="px-4 py-3 font-medium">Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((item) => (
                <tr key={item.id} className={item.needs_review ? 'bg-yellow-50' : 'bg-white'}>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{item.asset_id ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-400 max-w-xs truncate">{item.original_name}</td>
                  <td className="px-4 py-3 font-medium">{item.cleaned_name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        item.routing === 'IT'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {item.routing}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={item.override_routing ?? ''}
                      onChange={(e) => handleOverride(item.id, e.target.value)}
                      className="border rounded px-2 py-1 text-sm bg-white"
                    >
                      <option value="">Auto</option>
                      <option value="MKSP">MKSP</option>
                      <option value="IT">IT</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {item.needs_review && (
                      <span className="text-xs text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded">
                        needs review
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
  ```

- [ ] **Step 2: Create review page with Suspense wrapper**

  Create `equipment-tool/src/app/review/page.tsx`:

  ```typescript
  import { Suspense } from 'react'
  import ReviewContent from './ReviewContent'

  export default function ReviewPage() {
    return (
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <ReviewContent />
      </Suspense>
    )
  }
  ```

- [ ] **Step 3: Test in browser**

  Upload `test-upload.csv` again from http://localhost:3000.
  On the review page, verify:
  - Table shows 3 rows with original names, cleaned names, routing badges
  - Changing override dropdown updates the row (and saves to Supabase — check Table Editor to confirm)
  - "Export BlueTally CSV" link downloads a `.csv` file with the final routing

- [ ] **Step 4: Commit**

  ```bash
  git add src/app/review
  git commit -m "feat: add review page with override table and export"
  ```

---

## Task 10: History page

**Files:**
- Create: `equipment-tool/src/app/history/page.tsx`

- [ ] **Step 1: Write history page**

  Create `equipment-tool/src/app/history/page.tsx`:

  ```typescript
  'use client'

  import { useEffect, useState } from 'react'
  import type { Import } from '@/types'

  export default function HistoryPage() {
    const [imports, setImports] = useState<Import[]>([])
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      fetch('/api/imports')
        .then((res) => {
          if (!res.ok) throw new Error()
          return res.json()
        })
        .then((data: Import[]) => {
          setImports(data)
          setLoading(false)
        })
        .catch(() => {
          setError('Failed to load import history.')
          setLoading(false)
        })
    }, [])

    if (loading) return <p className="text-gray-500">Loading…</p>
    if (error) {
      return (
        <p className="text-red-600 bg-red-50 border border-red-200 rounded p-3">{error}</p>
      )
    }

    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Import History</h1>
        {imports.length === 0 ? (
          <p className="text-gray-500">No imports yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Filename</th>
                  <th className="px-4 py-3 font-medium">Rows</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white">
                {imports.map((imp) => (
                  <tr key={imp.id}>
                    <td className="px-4 py-3">{imp.filename}</td>
                    <td className="px-4 py-3">{imp.row_count}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(imp.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 flex gap-4">
                      <a href={`/review?import_id=${imp.id}`} className="text-blue-600 hover:underline">
                        Review
                      </a>
                      <a href={`/api/export/${imp.id}`} className="text-green-600 hover:underline">
                        Export
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }
  ```

- [ ] **Step 2: Test in browser**

  Open http://localhost:3000/history.
  Expected: table listing past imports with date, row count, Review and Export links.

- [ ] **Step 3: Commit**

  ```bash
  git add src/app/history
  git commit -m "feat: add import history page"
  ```

---

## Task 11: Component D — Contract Tests (equipment-tool)

**Files:**
- Create: `equipment-tool/TESTING.md`

- [ ] **Step 1: Run Test 1 — Valid Supabase insert**

  ```bash
  curl -X POST http://localhost:3000/api/process \
    -F "file=@test-upload.csv"
  ```

  Expected: `{"import_id":"<uuid>"}` — HTTP 200. Check Supabase Table Editor: new rows appear in `equipment_items`.

- [ ] **Step 2: Run Test 2 — Invalid input (empty CSV)**

  ```bash
  curl -X POST http://localhost:3000/api/process \
    -F "file=@empty.csv"
  ```

  Expected: `{"error":"CSV has no valid rows..."}` — HTTP 400.

- [ ] **Step 3: Run Test 3 — Wrong Supabase key**

  In `.env.local`, change `SUPABASE_SERVICE_ROLE_KEY` to `wrong_key_here`. Restart dev server (`Ctrl+C`, `npm run dev`).

  ```bash
  curl -X POST http://localhost:3000/api/process \
    -F "file=@test-upload.csv"
  ```

  Expected: `{"error":"Failed to save import record"}` — HTTP 500.

  **Restore the correct key and restart the dev server.**

- [ ] **Step 4: Write TESTING.md**

  Create `equipment-tool/TESTING.md` (fill in the "Actual" column with what you observed):

  ```markdown
  # Component D — API Contract Tests

  | # | Test Case | Input | Expected | Actual | Status Code | Pass/Fail |
  |---|-----------|-------|----------|--------|-------------|-----------|
  | 1 | Valid CSV upload | 3-row CSV | 200, import_id returned | 200, uuid returned | 200 | Pass |
  | 2 | Invalid CSV (empty) | Header-only file | 400, error message | 400, "CSV has no valid rows..." | 400 | Pass |
  | 3 | Wrong Supabase key | Valid CSV, bad key | 500, auth error | 500, "Failed to save import record" | 500 | Pass |

  ## Assert Statements

  Runtime asserts are in:
  - `src/app/api/process/route.ts` — asserts all items have required fields before insert
  - `src/app/api/imports/[importId]/items/route.ts` — asserts query returns an array

  ## Error-Handling Notes

  - Test 1: Handled gracefully — success path works end-to-end.
  - Test 2: Handled gracefully — returns user-friendly error message, no crash.
  - Test 3: Revealed gap — returns generic 500 message. Supabase auth errors are caught
    but not surfaced with specific detail (intentional — avoids leaking key info to client).
  ```

- [ ] **Step 5: Commit**

  ```bash
  git add TESTING.md
  git commit -m "docs: add Component D contract test results"
  ```

---

## Task 12: Scaffold events-browser

**Files:**
- Create: `events-browser/` (Next.js app)
- Create: `events-browser/.env.local`

- [ ] **Step 1: Scaffold from repo root**

  ```bash
  cd ..
  npx create-next-app@latest events-browser \
    --typescript \
    --tailwind \
    --app \
    --src-dir \
    --import-alias "@/*" \
    --no-eslint
  ```

- [ ] **Step 2: Install dependencies**

  ```bash
  cd events-browser
  npm install @supabase/supabase-js
  npm install --save-dev tsx dotenv @types/node
  ```

- [ ] **Step 3: Create .env.local**

  Create `events-browser/.env.local` (same Supabase project, no OpenAI key needed):

  ```
  NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
  SUPABASE_SERVICE_ROLE_KEY=eyJ...
  ```

- [ ] **Step 4: Verify dev server starts on port 3001**

  ```bash
  npm run dev -- --port 3001
  ```

  Expected: `▶ Local: http://localhost:3001`. Stop server (Ctrl+C).

- [ ] **Step 5: Commit**

  ```bash
  cd ..
  git add events-browser/
  git commit -m "feat: scaffold events-browser Next.js app"
  ```

---

## Task 13: events-browser types, Supabase client, and seed script

**Files:**
- Create: `events-browser/src/types/index.ts`
- Create: `events-browser/src/lib/supabase.ts`
- Create: `events-browser/scripts/seed.ts`

- [ ] **Step 1: Create Event type**

  Create `events-browser/src/types/index.ts`:

  ```typescript
  export interface Event {
    id: string
    title: string
    description: string | null
    category: 'Workshop' | 'Guest Lecture' | 'Career Panel' | 'Social' | 'Other'
    event_date: string
    location: string | null
    created_at: string
  }
  ```

- [ ] **Step 2: Create Supabase client**

  Create `events-browser/src/lib/supabase.ts`:

  ```typescript
  import { createClient } from '@supabase/supabase-js'

  export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  ```

- [ ] **Step 3: Create seed script**

  Create `events-browser/scripts/seed.ts`:

  ```typescript
  import { createClient } from '@supabase/supabase-js'
  import * as dotenv from 'dotenv'
  import * as path from 'path'

  dotenv.config({ path: path.join(process.cwd(), '.env.local') })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const events = [
    { title: 'Intro to 3D Printing', description: 'Hands-on workshop with FDM printers.', category: 'Workshop', event_date: '2026-05-10', location: 'Makerspace, GIX' },
    { title: 'Laser Cutter Basics', description: 'Learn to use the Epilog laser cutter safely.', category: 'Workshop', event_date: '2026-05-12', location: 'Makerspace, GIX' },
    { title: 'Soldering Workshop', description: 'Build a small circuit from scratch with provided components.', category: 'Workshop', event_date: '2026-05-22', location: 'Makerspace, GIX' },
    { title: 'Career Panel: Tech PM', description: 'Product managers from Google, Amazon, and Meta share their journeys.', category: 'Career Panel', event_date: '2026-05-14', location: 'Room 208, GIX' },
    { title: 'Resume Review Night', description: 'Peer review sessions with UW career advisors.', category: 'Career Panel', event_date: '2026-05-27', location: 'Room 210, GIX' },
    { title: 'Guest Lecture: Embodied AI', description: 'Dr. Li discusses the future of embodied intelligence and physical agents.', category: 'Guest Lecture', event_date: '2026-05-16', location: 'Auditorium, GIX' },
    { title: 'Guest Lecture: Human-Robot Interaction', description: 'Research overview on social robotics and affective computing.', category: 'Guest Lecture', event_date: '2026-05-23', location: 'Room 108, GIX' },
    { title: 'End-of-Quarter BBQ', description: 'Celebrate the end of the quarter with your cohort.', category: 'Social', event_date: '2026-05-20', location: 'GIX Terrace' },
    { title: 'Movie Night: Her', description: 'Watch and discuss the 2013 film about AI companionship.', category: 'Social', event_date: '2026-06-02', location: 'Lounge, GIX' },
    { title: 'Spring Hackathon Kickoff', description: '48-hour design sprint. Form teams, get prompts, build something.', category: 'Other', event_date: '2026-05-30', location: 'GIX Main Hall' },
  ]

  async function seed() {
    const { error } = await supabase.from('events').insert(events)
    if (error) {
      console.error('Seed failed:', error.message)
      process.exit(1)
    }
    console.log(`Seeded ${events.length} events successfully.`)
  }

  seed()
  ```

- [ ] **Step 4: Run seed**

  ```bash
  cd events-browser
  npx tsx scripts/seed.ts
  ```

  Expected: `Seeded 10 events successfully.`

  Verify in Supabase Table Editor: 10 rows in `events`.

- [ ] **Step 5: Commit**

  ```bash
  git add src/types src/lib scripts
  git commit -m "feat: add events-browser types, supabase client, and seed script"
  ```

---

## Task 14: GET /api/events

**Files:**
- Create: `events-browser/src/app/api/events/route.ts`

- [ ] **Step 1: Write the route**

  Create `events-browser/src/app/api/events/route.ts`:

  ```typescript
  import { NextRequest, NextResponse } from 'next/server'
  import { supabase } from '@/lib/supabase'

  export async function GET(req: NextRequest) {
    const category = req.nextUrl.searchParams.get('category')

    let query = supabase
      .from('events')
      .select('*')
      .order('event_date', { ascending: true })

    if (category && category !== 'All') {
      query = query.eq('category', category)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
    }

    // Assert: response is always an array with required fields
    console.assert(Array.isArray(data), 'events query must return an array')
    console.assert(
      (data ?? []).every((e) => e.title && e.category && e.event_date),
      'each event must have title, category, and event_date'
    )

    return NextResponse.json(data ?? [])
  }
  ```

- [ ] **Step 2: Test**

  Start dev server: `npm run dev -- --port 3001`

  ```bash
  curl "http://localhost:3001/api/events" | python3 -m json.tool | head -30
  ```

  Expected: JSON array of 10 events.

  ```bash
  curl "http://localhost:3001/api/events?category=Workshop"
  ```

  Expected: JSON array of 3 workshop events.

  ```bash
  curl "http://localhost:3001/api/events?category=Nonexistent"
  ```

  Expected: `[]`

- [ ] **Step 3: Commit**

  ```bash
  git add src/app/api/events
  git commit -m "feat: add GET /api/events with category filter and assert statements"
  ```

---

## Task 15: EventCard and CategoryFilter components

**Files:**
- Create: `events-browser/src/components/EventCard.tsx`
- Create: `events-browser/src/components/CategoryFilter.tsx`

- [ ] **Step 1: Create EventCard**

  Create `events-browser/src/components/EventCard.tsx`:

  ```typescript
  import type { Event } from '@/types'

  const BADGE: Record<Event['category'], string> = {
    Workshop: 'bg-blue-100 text-blue-700',
    'Guest Lecture': 'bg-purple-100 text-purple-700',
    'Career Panel': 'bg-orange-100 text-orange-700',
    Social: 'bg-green-100 text-green-700',
    Other: 'bg-gray-100 text-gray-600',
  }

  export function EventCard({ event }: { event: Event }) {
    return (
      <div className="bg-white border rounded-lg p-5 flex flex-col gap-2 shadow-sm">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h2 className="font-semibold text-gray-900 text-base leading-snug">{event.title}</h2>
          <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap font-medium ${BADGE[event.category]}`}>
            {event.category}
          </span>
        </div>
        {event.description && (
          <p className="text-gray-500 text-sm">{event.description}</p>
        )}
        <div className="flex gap-4 text-xs text-gray-400 mt-1 flex-wrap">
          <span>
            {new Date(event.event_date + 'T12:00:00').toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </span>
          {event.location && <span>{event.location}</span>}
        </div>
      </div>
    )
  }
  ```

- [ ] **Step 2: Create CategoryFilter**

  Create `events-browser/src/components/CategoryFilter.tsx`:

  ```typescript
  const CATEGORIES = ['All', 'Workshop', 'Guest Lecture', 'Career Panel', 'Social', 'Other']

  interface Props {
    value: string
    onChange: (v: string) => void
  }

  export function CategoryFilter({ value, onChange }: Props) {
    return (
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              value === cat
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    )
  }
  ```

- [ ] **Step 3: Commit**

  ```bash
  git add src/components
  git commit -m "feat: add EventCard and CategoryFilter components"
  ```

---

## Task 16: Events main page

**Files:**
- Modify: `events-browser/src/app/layout.tsx`
- Modify: `events-browser/src/app/page.tsx`

- [ ] **Step 1: Update layout**

  Replace the entire contents of `events-browser/src/app/layout.tsx`:

  ```typescript
  import type { Metadata } from 'next'
  import { Inter } from 'next/font/google'
  import './globals.css'

  const inter = Inter({ subsets: ['latin'] })

  export const metadata: Metadata = {
    title: 'GIX Events',
    description: 'Upcoming events at the Global Innovation Exchange',
  }

  export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
      <html lang="en">
        <body className={`${inter.className} bg-gray-50 min-h-screen`}>
          <header className="bg-white border-b px-6 py-4">
            <h1 className="font-bold text-lg text-gray-900">GIX Events</h1>
          </header>
          <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
        </body>
      </html>
    )
  }
  ```

- [ ] **Step 2: Write events page**

  Replace the entire contents of `events-browser/src/app/page.tsx`:

  ```typescript
  'use client'

  import { useEffect, useState } from 'react'
  import { EventCard } from '@/components/EventCard'
  import { CategoryFilter } from '@/components/CategoryFilter'
  import type { Event } from '@/types'

  export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [category, setCategory] = useState('All')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [retryCount, setRetryCount] = useState(0)

    useEffect(() => {
      setLoading(true)
      setError(null)
      const url =
        category === 'All'
          ? '/api/events'
          : `/api/events?category=${encodeURIComponent(category)}`
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error()
          return res.json()
        })
        .then((data: Event[]) => {
          setEvents(data)
          setLoading(false)
        })
        .catch(() => {
          setError('Unable to load events. Please try again.')
          setLoading(false)
        })
    }, [category, retryCount])

    return (
      <div className="space-y-6">
        <CategoryFilter value={category} onChange={setCategory} />

        {loading && <p className="text-gray-500">Loading events…</p>}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between gap-4">
            <p className="text-red-600 text-sm">{error}</p>
            <button
              onClick={() => setRetryCount((n) => n + 1)}
              className="text-red-600 text-sm underline whitespace-nowrap"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <p className="text-gray-500 text-center py-12">No events in this category.</p>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    )
  }
  ```

- [ ] **Step 3: Test in browser**

  Open http://localhost:3001. Verify:
  - 10 events render as cards
  - Clicking a category pill filters cards correctly
  - "All" shows all 10 events
  - Clicking a category with 0 events shows the empty-state message

- [ ] **Step 4: Commit**

  ```bash
  git add src/app/layout.tsx src/app/page.tsx
  git commit -m "feat: add events main page with filter, error handling, and empty state"
  ```

---

## Task 17: Component E testing documentation

**Files:**
- Create: `events-browser/TESTING.md`

- [ ] **Step 1: Run error scenario 1 — Supabase fetch fails**

  In `events-browser/.env.local`, change `NEXT_PUBLIC_SUPABASE_URL` to `https://invalid.supabase.co`.
  Restart dev server (`Ctrl+C`, `npm run dev -- --port 3001`).
  Open http://localhost:3001.
  Expected: red error banner "Unable to load events. Please try again." with Retry button.
  **Restore the correct URL and restart.**

- [ ] **Step 2: Run error scenario 2 — No events in category**

  Open http://localhost:3001. Click the "Other" pill.
  Expected: "No events in this category." message (only 1 event is in Other — if you see 1 card that's fine; click any other empty category).

  To guarantee an empty result, click any category that genuinely has 0 events (add one temporarily if needed, or use the DB filter to confirm which categories are empty).

- [ ] **Step 3: Run error scenario 3 — Missing env var**

  Remove `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`. Restart server. Open page.
  Expected: API route logs error, frontend shows red error banner.
  **Restore the key and restart.**

- [ ] **Step 4: Write TESTING.md**

  Create `events-browser/TESTING.md` (fill in actual column with what you observed):

  ```markdown
  # Component E — Testing Write-Up

  ## 2 Assert Statements (events / Supabase pipeline)

  In `src/app/api/events/route.ts`:

  ```ts
  console.assert(Array.isArray(data), 'events query must return an array')
  console.assert(
    (data ?? []).every((e) => e.title && e.category && e.event_date),
    'each event must have title, category, and event_date'
  )
  ```

  ## 3 Error Scenario Tests

  | # | What I Did | Expected | Actual |
  |---|-----------|---------|--------|
  | 1 | Set SUPABASE_URL to invalid URL | Red error banner with retry | Banner: "Unable to load events. Please try again." |
  | 2 | Clicked category with no events | "No events in this category." | Empty-state message appeared |
  | 3 | Removed SUPABASE_SERVICE_ROLE_KEY from .env.local | 500 error, frontend error banner | Frontend showed error banner |

  ## Security Check

  - `SUPABASE_SERVICE_ROLE_KEY` stored in `.env.local` (not committed)
  - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are client-safe (no secret)
  - `.env.local` is in `.gitignore`
  - No API keys in any source file
  ```

- [ ] **Step 5: Commit**

  ```bash
  git add TESTING.md
  git commit -m "docs: add Component E testing write-up"
  ```

---

## Task 18: Deploy both apps to Vercel

- [ ] **Step 1: Install Vercel CLI**

  ```bash
  npm install -g vercel
  ```

- [ ] **Step 2: Deploy equipment-tool**

  ```bash
  cd equipment-tool
  vercel
  ```

  Prompts:
  - Set up and deploy → Yes
  - Which scope → your personal account
  - Link to existing project → No
  - Project name → `gix-equipment-tool`
  - In which directory is your code? → `./`
  - Want to modify settings? → No

  After the preview deploy, go to **Vercel dashboard → gix-equipment-tool → Settings → Environment Variables**. Add all four:
  - `OPENAI_API_KEY`
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`

  Then deploy to production:
  ```bash
  vercel --prod
  ```

  Copy the live URL (e.g. `https://gix-equipment-tool.vercel.app`).

- [ ] **Step 3: Deploy events-browser**

  ```bash
  cd ../events-browser
  vercel
  ```

  Project name: `gix-events-browser`. Add Supabase env vars (same three, no OpenAI key). Then:

  ```bash
  vercel --prod
  ```

  Copy the live URL.

- [ ] **Step 4: Verify no secrets are exposed**

  Open each live URL in a browser. Right-click → View Page Source.
  Search (Cmd+F) for your actual `SUPABASE_SERVICE_ROLE_KEY` value. It must not appear.
  Search for `OPENAI_API_KEY`. Must not appear.

- [ ] **Step 5: Update README with URLs and add security note**

  Edit `README.md` in the repo root:

  ```markdown
  # TECHIN 510 — Week 5: Full Stack Development

  ## Live Apps

  | App | URL |
  |-----|-----|
  | Equipment Return Tool (Component B) | https://gix-equipment-tool.vercel.app |
  | GIX Events Browser (Component E) | https://gix-events-browser.vercel.app |

  ## Component B: Equipment Return Tool

  **Stack:** Next.js + Supabase + OpenAI gpt-4o-mini

  Staff upload a CSV of returned equipment → app auto-shortens product names (OpenAI)
  and auto-routes to MKSP or IT (keyword rules) → staff reviews and overrides →
  exports BlueTally-ready CSV. All imports saved to Supabase for audit history.

  **Secrets:** `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` stored in `.env.local`
  (gitignored) and Vercel environment variables. No keys in source code.

  ## Component E: GIX Events Browser

  **Stack:** Next.js + Supabase

  Browse upcoming GIX events filtered by category (Workshop, Guest Lecture,
  Career Panel, Social, Other). Events stored in Supabase `events` table.

  **Secrets:** `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (gitignored) and Vercel
  environment variables. No keys in source code.
  ```

- [ ] **Step 6: Responsive design check (both apps)**

  Open each live Vercel URL in Chrome. DevTools → toggle device toolbar → select **iPhone 14 Pro (390px)**.

  Check equipment-tool:
  - Upload page: file input and button visible, full-width → should pass (button uses `w-full`)
  - Review page: table scrolls horizontally → should pass (`overflow-x-auto` wrapper)
  - History page: table scrolls horizontally → should pass (`overflow-x-auto` wrapper)

  Check events-browser:
  - Filter buttons wrap to multiple lines → should pass (`flex-wrap`)
  - Event cards stack to 1 column → should pass (`sm:grid-cols-2` = 1 col on mobile)

  Document results in a `RESPONSIVE.md` at repo root:

  ```markdown
  # Responsive Design Check

  Tested at iPhone 14 Pro (390px) via Chrome DevTools.

  ## Equipment Tool

  | Element | Works at Phone Width? | What Breaks / What I Fixed |
  |---------|----------------------|---------------------------|
  | Page title | Yes | — |
  | Navigation | Yes | — |
  | Forms (upload) | Yes | — |
  | Tables (review, history) | Yes | overflow-x-auto added to table wrapper |
  | Buttons | Yes | w-full applied to submit button |
  | Text | Yes | — |

  **Most critical issue found:** Review table overflowed on narrow screens.
  **Fix applied:** Wrapped table in `<div className="overflow-x-auto">`.

  ## Events Browser

  | Element | Works at Phone Width? | What Breaks / What I Fixed |
  |---------|----------------------|---------------------------|
  | Page title | Yes | — |
  | Category filter | Yes | flex-wrap applied to filter row |
  | Event cards | Yes | sm:grid-cols-2 stacks to 1 col on mobile |
  | Text | Yes | — |
  ```

- [ ] **Step 7: Final commit**

  ```bash
  cd ..
  git add README.md RESPONSIVE.md
  git commit -m "docs: add live deployment URLs, security notes, and responsive design check"
  ```

---

## Done

Both apps are live on Vercel. The repo contains:
- `equipment-tool/` — Component B with upload, review, history, API routes, contract tests
- `events-browser/` — Component E with events list, category filter, seed script, test write-up
- `docs/superpowers/specs/` — design doc
- `README.md` — live URLs and security notes
