import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const revalidate = 0

const DEPTS = ['SHOP_EST','FACTORIES','LABOUR','KSPCB','BESCOM','BWSSB','FIRE','FOOD_SAFETY']

export async function GET() {
  const counts = await Promise.all(
    DEPTS.map(async dept => {
      const { count } = await supabaseAdmin
        .from('source_records')
        .select('*', { count: 'exact', head: true })
        .eq('dept_code', dept)
      return { dept, count: count ?? 0 }
    })
  )
  return NextResponse.json(Object.fromEntries(counts.map(c => [c.dept, c.count])))
}
