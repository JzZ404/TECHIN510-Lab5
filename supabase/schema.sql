-- Run this in your Supabase project: SQL Editor → New Query → paste and run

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
  item_status      text NOT NULL DEFAULT 'received'
                   CHECK (item_status IN ('received', 'damaged', 'missing', 'needs repair', 'retired')),
  asset_id         text,
  created_at       timestamptz DEFAULT now()
);

-- If you already created equipment_items before adding item status, run this:
-- ALTER TABLE equipment_items
-- ADD COLUMN item_status text NOT NULL DEFAULT 'received'
-- CHECK (item_status IN ('received', 'damaged', 'missing', 'needs repair', 'retired'));

CREATE TABLE events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  description text,
  category    text NOT NULL CHECK (category IN ('Workshop','Guest Lecture','Career Panel','Social','Other')),
  event_date  date NOT NULL,
  location    text,
  created_at  timestamptz DEFAULT now()
);

-- After running, disable RLS on all three tables:
-- Table Editor → click each table → shield icon → toggle Row Level Security OFF
