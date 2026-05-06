import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const revalidate = 0

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const pincode = searchParams.get('pincode') ?? '560058'
  const days = parseInt(searchParams.get('days') ?? '548')
  const status = searchParams.get('status') ?? 'active'

  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)

  const { data: ubids, error } = await supabaseAdmin
    .from('ubid_registry')
    .select('*')
    .eq('pincode', pincode)
    .eq('vitality_status', status)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!ubids?.length) return NextResponse.json([])

  // For each UBID, get last inspection event
  const results = await Promise.all(ubids.map(async u => {
    const { data: events } = await supabaseAdmin
      .from('activity_events')
      .select('event_date')
      .eq('ubid', u.ubid)
      .in('event_type', ['inspection_pass', 'inspection_fail'])
      .order('event_date', { ascending: false })
      .limit(1)

    const lastInsp = events?.[0]?.event_date ?? null
    if (!lastInsp || new Date(lastInsp) < cutoff) {
      return { ...u, last_inspection: lastInsp }
    }
    return null
  }))

  return NextResponse.json(
    results.filter(Boolean).sort((a, b) => (b!.vitality_score ?? 0) - (a!.vitality_score ?? 0))
  )
}
