import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const revalidate = 0

export async function GET(_: NextRequest, { params }: { params: { ubid: string } }) {
  const { data, error } = await supabaseAdmin
    .from('ubid_source_links')
    .select('*, source_records(dept_code, dept_record_id, raw_name)')
    .eq('ubid', params.ubid)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
