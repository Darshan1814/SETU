import { supabaseAdmin } from '@/lib/supabase'
import DeptGrid from '@/components/DeptGrid'

export const revalidate = 0

async function getStats() {
  const [{ data: ubids }, { data: queue }] = await Promise.all([
    supabaseAdmin.from('ubid_registry').select('vitality_status,vitality_score'),
    supabaseAdmin.from('review_queue').select('id').in('status', ['pending', 'in_review']),
  ])
  const counts = { active: 0, dormant: 0, closed: 0, unknown: 0 }
  const scores: number[] = []
  for (const u of ubids ?? []) {
    counts[u.vitality_status as keyof typeof counts]++
    if (u.vitality_score) scores.push(u.vitality_score)
  }
  return {
    total: (ubids ?? []).length,
    ...counts,
    queue: (queue ?? []).length,
    avg_score: scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '0',
  }
}

const STAT_CARDS = [
  { key: 'total',   label: 'Total UBIDs',    color: 'text-amber-600 dark:text-amber-400',  delta: 'Unique businesses identified' },
  { key: 'active',  label: 'Active',          color: 'text-green-700 dark:text-green-400',  delta: 'Vitality score ≥ 15' },
  { key: 'dormant', label: 'Dormant',         color: 'text-amber-700 dark:text-amber-400',  delta: 'Score 3–14' },
  { key: 'closed',  label: 'Closed',          color: 'text-red-700 dark:text-red-400',      delta: 'Score < 3' },
  { key: 'queue',   label: 'Review Queue',    color: 'text-blue-700 dark:text-blue-400',    delta: 'Pending human review' },
  { key: 'avg_score', label: 'Avg Score',     color: 'text-purple-700 dark:text-purple-400', delta: 'Mean vitality score' },
]

const KAFKA = [
  { name: 'raw.shop_est',       throughput: '1.2k/s', p: 6,  lag: 0 },
  { name: 'raw.factories',      throughput: '340/s',  p: 6,  lag: 0 },
  { name: 'raw.labour',         throughput: '890/s',  p: 6,  lag: 12 },
  { name: 'er.candidate_pairs', throughput: '4.1k/s', p: 12, lag: 0 },
  { name: 'er.verdicts',        throughput: '3.8k/s', p: 6,  lag: 0 },
  { name: 'events.activity',    throughput: '2.7k/s', p: 12, lag: 0 },
  { name: 'events.unmatched',   throughput: '41/s',   p: 3,  lag: 3 },
  { name: 'reviewer.decisions', throughput: '8/s',    p: 3,  lag: 0 },
]

export default async function OverviewPage() {
  const stats = await getStats()

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 border border-amber-200 dark:border-amber-900 rounded-xl p-6">
        <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-xs font-semibold px-3 py-1 rounded-full mb-3">
          🇮🇳 Karnataka Commerce &amp; Industries · KCI
        </div>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
          SETU — State Enterprise Tagging &amp; Unification
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-2xl text-sm">
          Sidecar intelligence fabric linking 40+ Karnataka department systems into a single business identity layer with explainable vitality classification.
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 italic">Connect the known. Surface the unknown. Govern the gap.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {STAT_CARDS.map(c => (
          <div key={c.key} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm">
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide mb-1">{c.label}</div>
            <div className={`text-2xl font-black tracking-tight ${c.color}`}>
              {typeof stats[c.key as keyof typeof stats] === 'number'
                ? (stats[c.key as keyof typeof stats] as number).toLocaleString()
                : stats[c.key as keyof typeof stats]}
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{c.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dept Grid */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
            Source Department Systems
          </h2>
          <DeptGrid />
        </div>

        {/* Kafka */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
            Kafka Stream Health
          </h2>
          <div className="space-y-2">
            {KAFKA.map(t => (
              <div key={t.name} className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0 text-sm flex-wrap gap-1">
                <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">{t.name}</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500 dark:text-gray-400">{t.throughput}</span>
                  <span className="text-gray-400 dark:text-gray-500">P{t.p}</span>
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${t.lag === 0 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>
                    lag: {t.lag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ER Thresholds */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
          ER Pipeline — Verdict Thresholds
        </h2>
        <div className="relative pt-7 mb-2">
          {/* Markers */}
          <div className="absolute top-0 flex flex-col items-center" style={{left:'30%',transform:'translateX(-50%)'}}>
            <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap mb-1">0.70 — Review</span>
            <div className="w-0.5 h-10 bg-gray-400 dark:bg-gray-500 opacity-50" />
          </div>
          <div className="absolute top-0 flex flex-col items-center" style={{left:'47%',transform:'translateX(-50%)'}}>
            <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap mb-1">0.95 — Auto-link</span>
            <div className="w-0.5 h-10 bg-gray-400 dark:bg-gray-500 opacity-50" />
          </div>
          <div className="h-5 rounded-full overflow-hidden flex">
            <div className="bg-red-500 opacity-70" style={{width:'30%'}} />
            <div className="bg-amber-500 opacity-70" style={{width:'17%'}} />
            <div className="bg-green-600 opacity-70 flex-1" />
          </div>
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className="text-red-600 dark:text-red-400">Reject (&lt;0.70)</span>
          <span className="text-amber-600 dark:text-amber-400">Human Review (0.70–0.94)</span>
          <span className="text-green-700 dark:text-green-400">Auto-link (≥0.95)</span>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[['94.1%','Auto-linked','green'],['4.8%','Sent to Review','amber'],['1.1%','Rejected','red']].map(([v,l,c]) => (
            <div key={l} className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className={`text-xl font-black ${c==='green'?'text-green-700 dark:text-green-400':c==='amber'?'text-amber-600 dark:text-amber-400':'text-red-600 dark:text-red-400'}`}>{v}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
