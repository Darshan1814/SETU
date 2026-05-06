import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const revalidate = 0

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')
  const limit = parseInt(searchParams.get('limit') ?? '20')

  let query = supabaseAdmin.from('ubid_registry').select('*').order('vitality_score', { ascending: false, nullsFirst: false }).limit(limit)

  if (q) {
    // Try PAN exact match first, then name ilike
    const { data: byPan } = await supabaseAdmin.from('ubid_registry').select('*').eq('pan', q.toUpperCase()).limit(1)
    if (byPan?.length) return NextResponse.json(byPan)
    query = supabaseAdmin.from('ubid_registry').select('*').ilike('canonical_name', `%${q}%`).limit(limit)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
