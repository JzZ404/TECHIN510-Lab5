import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { toCsv } from '@/lib/csv'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ importId: string }> }
) {
  const { importId } = await params

  const { data, error } = await supabase
    .from('equipment_items')
    .select('asset_id, cleaned_name, routing, override_routing')
    .eq('import_id', importId)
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
      'Content-Disposition': `attachment; filename="bluetally-${importId.slice(0, 8)}.csv"`,
    },
  })
}
