'use client'
import { useState, useEffect } from 'react'
import { UBIDRecord } from '@/lib/supabase'

function Badge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    active:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700',
    dormant: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700',
    closed:  'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700',
    unknown: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600',
  }
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border uppercase ${cls[status] ?? cls.unknown}`}>{status}</span>
}

function scoreColor(s: number | null) {
  if (!s) return 'text-gray-400'
  if (s >= 15) return 'text-green-700 dark:text-green-400'
  if (s >= 3)  return 'text-amber-600 dark:text-amber-400'
  return 'text-red-600 dark:text-red-400'
}

function UBIDCard({ u }: { u: UBIDRecord }) {
  const [open, setOpen] = useState(false)
  const [links, setLinks] = useState<any[]>([])
  const [loadingLinks, setLoadingLinks] = useState(false)

  async function toggle() {
    setOpen(v => !v)
    if (!open && !links.length) {
      setLoadingLinks(true)
      const res = await fetch(`/api/ubids/${u.ubid}/links`)
      setLinks(await res.json())
      setLoadingLinks(false)
    }
  }

  return (
    <div onClick={toggle} className={`bg-white dark:bg-gray-900 border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${open ? 'border-amber-400 dark:border-amber-500' : 'border-gray-200 dark:border-gray-800 hover:border-amber-300'}`}>
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <div className="font-bold text-gray-900 dark:text-gray-100 text-sm">{u.canonical_name}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">📍 {u.canonical_addr ?? '—'}</div>
          <div className="font-mono text-xs text-gray-400 dark:text-gray-500 mt-1 truncate">{u.ubid}</div>
        </div>
        <div className="text-right flex-shrink-0">
          <Badge status={u.vitality_status} />
          <div className={`text-xl font-black mt-1 ${scoreColor(u.vitality_score)}`}>{u.vitality_score?.toFixed(1) ?? '—'}</div>
          <div className="text-xs text-gray-400 dark:text-gray-500">score</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 mt-3">
        {u.pan && <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">PAN: {u.pan}</span>}
        {u.gstin && <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">GSTIN: {u.gstin.slice(0,15)}</span>}
        {u.pincode && <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">📌 {u.pincode}</span>}
      </div>
      {open && (
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800" onClick={e => e.stopPropagation()}>
          <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">Linked Source Records</div>
          {loadingLinks ? <span className="spinner" /> : links.length === 0 ? (
            <p className="text-xs text-gray-400">No linked records.</p>
          ) : links.map((l: any) => (
            <div key={l.id} className="flex items-center gap-2 py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0 flex-wrap text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300 w-20">{l.source_records?.dept_code}</span>
              <span className="font-mono text-gray-400 dark:text-gray-500 flex-1 truncate">{l.source_records?.dept_record_id}</span>
              <div className="w-16 h-1 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                <div className="h-full bg-blue-500 rounded" style={{width:`${(l.confidence*100).toFixed(0)}%`}} />
              </div>
              <span className="text-gray-500 dark:text-gray-400">{(l.confidence*100).toFixed(0)}%</span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${l.link_method==='auto_pan'?'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400':'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'}`}>{l.link_method}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function UBIDPage() {
  const [ubids, setUbids] = useState<UBIDRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [lookupResult, setLookupResult] = useState<UBIDRecord | null | 'none'>(null)
  const [looking, setLooking] = useState(false)

  useEffect(() => {
    fetch('/api/ubids?limit=30').then(r => r.json()).then(d => { setUbids(d); setLoading(false) })
  }, [])

  async function lookup() {
    if (!q.trim()) return
    setLooking(true); setLookupResult(null)
    const res = await fetch(`/api/ubids?q=${encodeURIComponent(q)}&limit=1`)
    const data = await res.json()
    setLookupResult(data[0] ?? 'none')
    setLooking(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">UBID Registry</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Every business gets one Unique Business Identifier, anchored to PAN/GSTIN. Live from the registry database.</p>
      </div>

      {/* Lookup */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />UBID Lookup</h2>
        <div className="flex gap-2 flex-wrap">
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key==='Enter'&&lookup()}
            className="flex-1 min-w-48 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400"
            placeholder="Search by PAN, business name, or UBID…" />
          <button onClick={lookup} disabled={looking}
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold px-4 py-2 rounded-lg text-sm hover:opacity-90 disabled:opacity-50">
            {looking ? <span className="spinner" /> : 'Lookup →'}
          </button>
        </div>
        {lookupResult && lookupResult !== 'none' && (
          <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex justify-between items-start flex-wrap gap-3">
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">UBID Found</div>
                <div className="font-bold text-gray-900 dark:text-gray-100">{lookupResult.canonical_name}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{lookupResult.canonical_addr}</div>
                <div className="font-mono text-xs text-gray-400 mt-1">{lookupResult.ubid}</div>
              </div>
              <div className="text-center">
                <Badge status={lookupResult.vitality_status} />
                <div className={`text-2xl font-black mt-1 ${scoreColor(lookupResult.vitality_score)}`}>{lookupResult.vitality_score?.toFixed(1)}</div>
                <div className="text-xs text-gray-400">vitality score</div>
              </div>
            </div>
          </div>
        )}
        {lookupResult === 'none' && <p className="mt-3 text-sm text-red-600 dark:text-red-400">No UBID found for that query.</p>}
      </div>

      {/* List */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
          Live UBID Records <span className="font-normal normal-case text-gray-400">(click to expand)</span>
        </h2>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-gray-500"><span className="spinner" /> Loading records…</div>
        ) : (
          <div className="space-y-3">{ubids.map(u => <UBIDCard key={u.ubid} u={u} />)}</div>
        )}
      </div>
    </div>
  )
}
