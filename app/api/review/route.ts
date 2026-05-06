import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const revalidate = 0

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('review_queue')
    .select('*')
    .in('status', ['pending', 'in_review'])
    .order('priority', { ascending: true })
    .limit(20)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const { id, action, comment } = await req.json()

  const [{ error: e1 }, { error: e2 }] = await Promise.all([
    supabaseAdmin.from('reviewer_actions').insert({ queue_item_id: id, action, comment: comment ?? '' }),
    supabaseAdmin.from('review_queue').update({ status: 'resolved', resolved_at: new Date().toISOString() }).eq('id', id),
  ])

  if (e1 || e2) return NextResponse.json({ error: e1?.message ?? e2?.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
