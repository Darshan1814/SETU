'use client'
import { useState } from 'react'

export default function QueryPage() {
  const [pincode, setPincode] = useState('560058')
  const [days, setDays] = useState('548')
  const [status, setStatus] = useState('active')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [ran, setRan] = useState(false)

  async function run() {
    setLoading(true); setRan(true)
    const res = await fetch(`/api/query?pincode=${pincode}&days=${days}&status=${status}`)
    setResults(await res.json())
    setLoading(false)
  }

  const scoreColor = (s: number) => s >= 15 ? 'text-green-700 dark:text-green-400' : s >= 3 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">Query API</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Cross-department queries impossible before SETU. Live results from the database.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Builder */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Query Builder</h2>
          <div className="space-y-3">
            {[
              { label: 'Pincode', el: <input value={pincode} onChange={e=>setPincode(e.target.value)} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400 w-32" /> },
              { label: 'Vitality Status', el: <select value={status} onChange={e=>setStatus(e.target.value)} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400"><option value="active">Active</option><option value="dormant">Dormant</option><option value="closed">Closed</option></select> },
              { label: 'No inspection (days)', el: <input value={days} onChange={e=>setDays(e.target.value)} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400 w-24" /> },
            ].map(r => (
              <div key={r.label} className="flex items-center gap-3 flex-wrap">
                <label className="text-sm text-gray-600 dark:text-gray-400 w-40">{r.label}</label>
                {r.el}
              </div>
            ))}
            <button onClick={run} disabled={loading}
              className="mt-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold px-5 py-2 rounded-lg text-sm hover:opacity-90 disabled:opacity-50 flex items-center gap-2">
              {loading ? <><span className="spinner" /> Running…</> : 'Run Query →'}
            </button>
          </div>
        </div>

        {/* SQL */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Generated SQL</h2>
          <pre className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-xs overflow-x-auto text-gray-700 dark:text-gray-300 leading-relaxed">{`SELECT u.ubid, u.canonical_name,
  u.vitality_score,
  MAX(ae.event_date) FILTER (
    WHERE ae.event_type IN (
      'inspection_pass','inspection_fail')
  ) AS last_inspection
FROM ubid_registry u
LEFT JOIN activity_events ae
  ON ae.ubid = u.ubid
WHERE u.pincode = '${pincode}'
  AND u.vitality_status = '${status}'
HAVING last_inspection < NOW()
  - INTERVAL '${days} days'
  OR last_inspection IS NULL
ORDER BY u.vitality_score DESC;`}</pre>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Results</h2>
        {!ran ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">Run a query above to see live results.</p>
        ) : loading ? (
          <div className="flex items-center gap-2 text-sm text-gray-500"><span className="spinner" /> Running query…</div>
        ) : results.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No results found for these filters.</p>
        ) : (
          <>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Found <strong className="text-amber-600 dark:text-amber-400">{results.length}</strong> {status} businesses in {pincode} with no inspection in {days}+ days
              <span className="text-gray-400 dark:text-gray-500 ml-2">· live data</span>
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    {['UBID','Business Name','Address','Score','Last Inspection'].map(h => (
                      <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-800">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((r: any) => (
                    <tr key={r.ubid} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="py-2.5 px-3 font-mono text-xs text-gray-400 dark:text-gray-500">{r.ubid.slice(0,8)}…</td>
                      <td className="py-2.5 px-3 font-semibold text-gray-900 dark:text-gray-100">{r.canonical_name}</td>
                      <td className="py-2.5 px-3 text-gray-500 dark:text-gray-400 text-xs">{r.canonical_addr ?? '—'}</td>
                      <td className="py-2.5 px-3"><span className={`font-black ${scoreColor(r.vitality_score)}`}>{r.vitality_score?.toFixed(1)}</span></td>
                      <td className={`py-2.5 px-3 text-xs font-medium ${r.last_inspection ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                        {r.last_inspection ?? '⚠ Never inspected'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Endpoints */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />API Endpoints</h2>
        <div className="space-y-2">
          {[
            ['GET','green','/api/ubids?q=ABCDE1234F'],
            ['GET','green','/api/ubids/[ubid]/links'],
            ['GET','green','/api/query?pincode=560058&days=548&status=active'],
            ['POST','amber','/api/review  { id, action, comment }'],
            ['GET','green','/api/stats'],
            ['POST','amber','/api/ai  { messages, context }'],
          ].map(([m,c,path]) => (
            <div key={path} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2 font-mono text-xs flex-wrap">
              <span className={`font-bold min-w-10 ${c==='green'?'text-green-700 dark:text-green-400':'text-amber-600 dark:text-amber-400'}`}>{m}</span>
              <span className="text-cyan-700 dark:text-cyan-400">{path}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
