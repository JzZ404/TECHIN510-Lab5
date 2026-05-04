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
      const routing = classifyRouting(row.product_name)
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
