import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client-side (anon)
export const supabase = createClient(url, anon)

// Server-side (service role — bypasses RLS)
export const supabaseAdmin = createClient(url, service)

export type VitalityStatus = 'active' | 'dormant' | 'closed' | 'unknown'

export interface UBIDRecord {
  ubid: string
  pan: string | null
  gstin: string | null
  canonical_name: string
  canonical_addr: string | null
  pincode: string | null
  vitality_status: VitalityStatus
  vitality_score: number | null
  vitality_at: string | null
  created_at: string
}

export interface ReviewQueueItem {
  id: string
  queue_type: 'er_pair' | 'unmatched_event'
  payload: {
    record_a: { dept: string; name: string; addr: string; pincode: string; pan: string | null }
    record_b: { dept: string; name: string; addr: string; pincode: string; pan: string | null } | null
    shap?: { feature: string; value: number }[]
  }
  er_score: number | null
  priority: number
  status: 'pending' | 'in_review' | 'resolved' | 'deferred'
  created_at: string
}

export interface ActivityEvent {
  id: string
  ubid: string
  dept_code: string
  event_type: string
  event_date: string
  event_value: number | null
  event_status: string | null
}
