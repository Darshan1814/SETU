import { supabaseAdmin } from '@/lib/supabase'
import VitalityChart from '@/components/VitalityChart'

export const revalidate = 0

async function getDistribution() {
  const { data } = await supabaseAdmin.from('ubid_registry').select('vitality_status,vitality_score,created_at')
  const dist = { active: 0, dormant: 0, closed: 0, unknown: 0 }
  for (const u of data ?? []) dist[u.vitality_status as keyof typeof dist]++
  return { dist, total: (data ?? []).length }
}

const EVENTS = [
  { type: 'licence_renewal',                weight: '+10', color: 'green' },
  { type: 'inspection_pass',                weight: '+8',  color: 'green' },
  { type: 'compliance_filing',              weight: '+7',  color: 'green' },
  { type: 'electricity_consumption_nonzero',weight: '+6',  color: 'green' },
  { type: 'water_consumption_nonzero',      weight: '+5',  color: 'green' },
  { type: 'inspection_fail',                weight: '+3',  color: 'amber' },
  { type: 'inspection_notice',              weight: '+2',  color: 'amber' },
  { type: 'electricity_consumption_zero',   weight: '−4',  color: 'red' },
  { type: 'licence_expired_no_renewal',     weight: '−6',  color: 'red' },
  { type: 'closure_notice',                 weight: '−15', color: 'red' },
]

export default async function VitalityPage() {
  const { dist, total } = await getDistribution()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">Vitality Engine</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Weighted recency-decay scoring classifies every UBID as Active, Dormant, or Closed.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live distribution */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Live Distribution ({total.toLocaleString()} UBIDs)</h2>
          <div className="space-y-3">
            {[
              { label: 'Active',  val: dist.active,  color: 'bg-green-500', text: 'text-green-700 dark:text-green-400' },
              { label: 'Dormant', val: dist.dormant, color: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
              { label: 'Closed',  val: dist.closed,  color: 'bg-red-500',   text: 'text-red-600 dark:text-red-400' },
              { label: 'Unknown', val: dist.unknown, color: 'bg-gray-400',  text: 'text-gray-500 dark:text-gray-400' },
            ].map(r => (
              <div key={r.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{r.label}</span>
                  <span className={`font-bold ${r.text}`}>{r.val.toLocaleString()} ({total ? ((r.val/total)*100).toFixed(1) : 0}%)</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full ${r.color} rounded-full transition-all`} style={{width: total ? `${(r.val/total)*100}%` : '0%'}} />
                </div>
              </div>
            ))}
          </div>
          <VitalityChart dist={dist} />
        </div>

        {/* Formula */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Decay Score Formula</h2>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 font-mono text-sm text-gray-700 dark:text-gray-300 mb-4">
            <div className="text-gray-400 text-xs mb-1"># score = Σ weight × exp(−λ × days_ago)</div>
            score = Σ w<sub>i</sub> × e<sup>−0.005 × d<sub>i</sub></sup>
          </div>
          <div className="space-y-2">
            {[
              { label: 'score ≥ 15', status: 'Active',  bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-300 dark:border-green-700', text: 'text-green-700 dark:text-green-400' },
              { label: '3 ≤ score < 15', status: 'Dormant', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-300 dark:border-amber-700', text: 'text-amber-600 dark:text-amber-400' },
              { label: 'score < 3', status: 'Closed',  bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-300 dark:border-red-700', text: 'text-red-600 dark:text-red-400' },
            ].map(r => (
              <div key={r.status} className={`flex justify-between items-center p-3 ${r.bg} border ${r.border} rounded-lg`}>
                <span className="text-sm text-gray-700 dark:text-gray-300">{r.label}</span>
                <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full border ${r.border} ${r.text}`}>{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Event weights */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Event Weight Table</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {EVENTS.map(e => (
            <div key={e.type} className={`flex justify-between items-center p-3 rounded-lg border text-sm
              ${e.color==='green'?'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800':''}
              ${e.color==='amber'?'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800':''}
              ${e.color==='red'?'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800':''}`}>
              <span className="text-gray-700 dark:text-gray-300 text-xs">{e.type.replace(/_/g,' ')}</span>
              <span className={`font-black text-sm ${e.color==='green'?'text-green-700 dark:text-green-400':e.color==='amber'?'text-amber-600 dark:text-amber-400':'text-red-600 dark:text-red-400'}`}>{e.weight}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Evidence sample */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Sample Evidence Bundle</h2>
        <pre className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-xs overflow-x-auto text-gray-700 dark:text-gray-300 leading-relaxed">{`// vitality_snapshots.evidence_json
[
  { "event_type": "licence_renewal",   "event_date": "2026-04-28", "base_weight": 10, "decay_factor": 0.9960, "contribution": 9.96 },
  { "event_type": "inspection_pass",   "event_date": "2026-03-15", "base_weight": 8,  "decay_factor": 0.9380, "contribution": 7.50 },
  { "event_type": "electricity_nonzero","event_date": "2026-04-01","base_weight": 6,  "decay_factor": 0.9720, "contribution": 5.83 }
]
// total_score: 42.7 → ACTIVE`}</pre>
      </div>
    </div>
  )
}
