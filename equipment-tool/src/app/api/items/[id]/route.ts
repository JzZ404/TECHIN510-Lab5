import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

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
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 })
  }

  return NextResponse.json(data)
}
