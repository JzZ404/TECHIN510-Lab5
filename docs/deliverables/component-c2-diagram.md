# Component C.2 — 3-Tier Architecture Diagram

**App:** GIX Equipment Return Tool (Component B)

---

```mermaid
graph TD
    subgraph T1["🖥️  TIER 1 — Browser (Client)"]
        UP["Upload Page\n──────────────────\nuser selects CSV file\nclicks 'Process CSV'"]
        RV["Review Page\n──────────────────\nstaff reviews cleaned names\nsets override routing\nclicks Export CSV"]
        HX["History Page\n──────────────────\nstaff views past imports\nlinks to review or export"]
    end

    subgraph T2["⚙️  TIER 2 — Next.js App Server (API Routes)"]
        PR["POST /api/process\n──────────────────\n1. parse CSV (papaparse)\n2. call OpenAI → shorten names\n3. keyword-classify MKSP / IT\n4. INSERT to Supabase"]
        GI["GET /api/imports\nGET /api/imports/[id]/items\n──────────────────\nSELECT from imports\n+ equipment_items"]
        PA["PATCH /api/items/[id]\n──────────────────\nUPDATE override_routing\nin equipment_items"]
        EX["GET /api/export/[id]\n──────────────────\nSELECT items → build CSV\ncoalesce(override, auto) routing"]
    end

    subgraph EXT["🤖  External API"]
        OA["OpenAI gpt-4o-mini\n──────────────────\nreceives: raw Amazon product name\nreturns: shortened name ≤40 chars\nfallback: truncate if API fails"]
    end

    subgraph T3["🗄️  TIER 3 — Supabase (PostgreSQL)"]
        TI[("imports\n─────────────────\nid · filename\nrow_count · created_at")]
        TE[("equipment_items\n─────────────────\noriginal_name · cleaned_name\nrouting · override_routing\nitem_status · needs_review\nasset_id · import_id")]
    end

    %% Browser → Server requests
    UP -->|"HTTP POST\nmultipart/form-data ← CSV file"| PR
    RV -->|"HTTP GET\n?import_id=uuid"| GI
    RV -->|"HTTP PATCH\nJSON {override_routing}"| PA
    RV -->|"HTTP GET\n→ triggers CSV download"| EX
    HX -->|"HTTP GET\nJSON"| GI

    %% Server → External API
    PR <-->|"HTTPS POST → JSON prompt\nHTTPS 200 ← JSON {name}"| OA

    %% Server → Database
    PR -->|"SQL INSERT"| TI
    PR -->|"SQL INSERT"| TE
    GI -->|"SQL SELECT *"| TI
    GI -->|"SQL SELECT *"| TE
    PA -->|"SQL UPDATE\nset override_routing"| TE
    EX -->|"SQL SELECT\nasset_id, cleaned_name,\nrouting, override_routing"| TE

    %% Database → Server responses (implicit in Supabase client)
    TI -.->|"JSON rows"| GI
    TE -.->|"JSON rows"| GI
    TE -.->|"JSON row"| PA
    TE -.->|"JSON rows"| EX

    %% Server → Browser responses
    PR -->|"HTTP 200\nJSON {import_id}"| UP
    GI -->|"HTTP 200\nJSON array"| RV
    GI -->|"HTTP 200\nJSON array"| HX
    PA -->|"HTTP 200\nJSON updated row"| RV
    EX -->|"HTTP 200\ntext/csv attachment"| RV
```

---

## Tier Summary

| Tier | What lives here | Job |
|------|----------------|-----|
| **1 — Browser** | React pages (Upload, Review, History) | What the staff sees and interacts with |
| **2 — Next.js Server** | API routes (`/api/process`, `/api/imports`, `/api/items`, `/api/export`) | Process requests, call OpenAI, read/write DB |
| **3 — Supabase** | `imports` + `equipment_items` tables | Persist data across sessions and users |

**External API:** OpenAI `gpt-4o-mini` is called from Tier 2 only — the API key never reaches the browser.

---

## Data Flow Walkthrough

1. Staff uploads CSV → **Browser** sends `multipart/form-data` → **Server**
2. **Server** calls **OpenAI** with each raw product name → gets shortened name back
3. **Server** applies keyword rules (IT/MKSP), INSERTs to **Supabase**, returns `import_id`
4. **Browser** navigates to Review page → **Server** SELECTs items from **Supabase** → **Browser** renders table
5. Staff changes override dropdown → **Browser** PATCHes **Server** → **Server** UPDATEs **Supabase**
6. Staff clicks Export → **Server** SELECTs from **Supabase**, builds CSV, sends as file download
