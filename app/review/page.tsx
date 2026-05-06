'use client'
import { useState, useEffect } from 'react'
import { ReviewQueueItem } from '@/lib/supabase'

function ShapBar({ shap }: { shap: { feature: string; value: number }[] }) {
  const max = Math.max(...shap.map(s => s.value), 0.01)
  return (
    <div className="space-y-1.5 mt-3">
      <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">SHAP Feature Contributions</div>
      {shap.map(s => (
        <div key={s.feature} className="flex items-center gap-2 text-xs">
          <span className="font-mono text-gray-500 dark:text-gray-400 w-40 flex-shrink-0">{s.feature}</span>
          <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
            <div className="h-full bg-blue-500 rounded" style={{width:`${(s.value/max)*100}%`}} />
          </div>
          <span className="text-gray-400 dark:text-gray-500 w-8 text-right">+{s.value.toFixed(2)}</span>
        </div>
      ))}
    </div>
  )
}

export default function ReviewPage() {
  const [items, setItems] = useState<ReviewQueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/review').then(r => r.json()).then(d => { setItems(d); setLoading(false) })
  }, [])

  async function act(id: string, action: string) {
    setActing(id)
    await fetch('/api/review', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id, action }) })
    setItems(prev => prev.filter(i => i.id !== id))
    setActing(null)
  }

  const statusBadge: Record<string, string> = {
    pending:   'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    in_review: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">Review Queue</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Human-in-the-loop review for ER pairs in the 0.70–0.94 confidence band.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2 text-center shadow-sm">
            <div className="text-xl font-black text-amber-600 dark:text-amber-400">{items.length}</div>
            <div className="text-xs text-gray-400">Pending</div>
          </div>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2 text-center shadow-sm">
            <div className="text-xl font-black text-green-700 dark:text-green-400">97.3%</div>
            <div className="text-xs text-gray-400">Accuracy</div>
          </div>
        </div>
      </div>

      {/* Pipeline */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />ER Pipeline Flow</h2>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {[['📥','Blocking','LSH + Phonetic'],['🧮','Scoring','LightGBM · 20 features'],['📐','Calibration','Isotonic regression'],['⚖️','Verdict','Auto / Review / Reject'],['🪙','UBID Mint','UUID v5']].map(([icon,name,desc],i,arr) => (
            <>
              <div key={name} className="flex-shrink-0 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 text-center min-w-24">
                <div className="text-xl mb-1">{icon}</div>
                <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">{name}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{desc}</div>
              </div>
              {i < arr.length-1 && <span key={`a${i}`} className="text-gray-400 flex-shrink-0">→</span>}
            </>
          ))}
        </div>
      </div>

      {/* Queue items */}
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-gray-500"><span className="spinner" /> Loading queue…</div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-8 text-center text-gray-500 dark:text-gray-400">
          ✅ Queue is empty — all pairs resolved.
        </div>
      ) : items.map(item => (
        <div key={item.id} className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm transition-opacity ${acting===item.id?'opacity-40 pointer-events-none':''}`}>
          <div className="flex items-start justify-between flex-wrap gap-2 mb-4">
            <div>
              <div className="text-xs text-gray-400 uppercase tracking-wide">{item.queue_type === 'er_pair' ? 'ER Pair Review' : 'Unmatched Event'} · Priority {item.priority}</div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{((item.er_score ?? 0)*100).toFixed(0)}%</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">match confidence</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusBadge[item.status] ?? ''}`}>{item.status}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {[item.payload.record_a, item.payload.record_b].map((r, i) => r ? (
              <div key={i} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{r.dept}</div>
                <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{r.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{r.addr}</div>
                {r.pan && <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400 mt-1">PAN: {r.pan}</div>}
              </div>
            ) : (
              <div key={i} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex items-center justify-center text-xs text-gray-400">No match candidate</div>
            ))}
          </div>
          {item.payload.shap?.length ? <ShapBar shap={item.payload.shap} /> : null}
          <div className="flex gap-2 mt-4 flex-wrap">
            <button onClick={() => act(item.id,'confirm_match')} className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:opacity-80">✓ Confirm Match</button>
            <button onClick={() => act(item.id,'confirm_nonmatch')} className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:opacity-80">✗ Not a Match</button>
            <button onClick={() => act(item.id,'defer')} className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:opacity-80">⏸ Defer</button>
            <button onClick={() => act(item.id,'split')} className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:opacity-80">✂ Split</button>
          </div>
        </div>
      ))}
    </div>
  )
}
