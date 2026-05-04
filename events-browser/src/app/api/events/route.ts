import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const CATEGORIES = ['Workshop', 'Guest Lecture', 'Career Panel', 'Social', 'Other']

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get('category')

  if (category && category !== 'All' && !CATEGORIES.includes(category)) {
    return NextResponse.json([], { status: 200 })
  }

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

  console.assert(Array.isArray(data), 'events query must return an array')
  console.assert(
    (data ?? []).every((event) => event.title && event.category && event.event_date),
    'each event must have title, category, and event_date'
  )

  return NextResponse.json(data ?? [])
}
