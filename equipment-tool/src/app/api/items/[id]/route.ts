import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const ROUTINGS = ['MKSP', 'IT'] as const
const ITEM_STATUSES = ['received', 'damaged', 'missing', 'needs repair', 'retired'] as const

type ItemPatch = {
  override_routing?: 'MKSP' | 'IT' | null
  cleaned_name?: string
  item_status?: (typeof ITEM_STATUSES)[number]
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  let body: ItemPatch
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (
    body.override_routing !== undefined &&
    body.override_routing !== null &&
    !ROUTINGS.includes(body.override_routing)
  ) {
    return NextResponse.json(
      { error: 'override_routing must be MKSP, IT, or null' },
      { status: 400 }
    )
  }

  if (
    body.item_status !== undefined &&
    !ITEM_STATUSES.includes(body.item_status)
  ) {
    return NextResponse.json(
      { error: 'item_status must be received, damaged, missing, needs repair, or retired' },
      { status: 400 }
    )
  }

  if (body.cleaned_name !== undefined && body.cleaned_name.trim().length === 0) {
    return NextResponse.json(
      { error: 'cleaned_name cannot be empty' },
      { status: 400 }
    )
  }

  const updates: Partial<ItemPatch> = {}

  if ('override_routing' in body) {
    updates.override_routing = body.override_routing ?? null
  }
  if (body.item_status !== undefined) {
    updates.item_status = body.item_status
  }
  if (body.cleaned_name !== undefined) {
    updates.cleaned_name = body.cleaned_name.trim().slice(0, 40)
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('equipment_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 })
  }

  return NextResponse.json(data)
}
