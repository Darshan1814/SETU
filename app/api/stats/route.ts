import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const revalidate = 0

export async function GET() {
  const [{ data: ubids }, { data: queue }] = await Promise.all([
    supabaseAdmin.from('ubid_registry').select('vitality_status,vitality_score'),
    supabaseAdmin.from('review_queue').select('id').in('status', ['pending', 'in_review']),
  ])

  const counts = { active: 0, dormant: 0, closed: 0, unknown: 0 }
  const scores: number[] = []
  for (const u of ubids ?? []) {
    counts[u.vitality_status as keyof typeof counts] = (counts[u.vitality_status as keyof typeof counts] || 0) + 1
    if (u.vitality_score) scores.push(u.vitality_score)
  }
  const avg_score = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '0'

  return NextResponse.json({
    total: (ubids ?? []).length,
    ...counts,
    queue: (queue ?? []).length,
    avg_score,
  })
}
