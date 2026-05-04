import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ importId: string }> }
) {
  const { importId } = await params

  const { data, error } = await supabase
    .from('equipment_items')
    .select('*')
    .eq('import_id', importId)
    .order('created_at', { ascending: true })

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 })
  }

  // Assert: response is always an array
  console.assert(Array.isArray(data), 'equipment_items query must return an array')

  return NextResponse.json(data ?? [])
}
