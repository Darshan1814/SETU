const LAYERS = [
  { title: 'SOURCE LAYER (read-only)', desc: 'Shop Est. API · Factories DB · Labour CSV · KSPCB REST · BESCOM · BWSSB · Fire · Food Safety', color: 'border-amber-400 dark:border-amber-600', titleColor: 'text-amber-600 dark:text-amber-400', arrow: 'CDC / Batch Pull (no write-back)' },
  { title: 'INGESTION LAYER', desc: 'Apache Kafka ← Debezium CDC / REST Pollers · Topics: raw.* · events.*', color: 'border-blue-400 dark:border-blue-600', titleColor: 'text-blue-600 dark:text-blue-400', arrow: 'Faust stream consumers' },
  { title: 'NORMALISATION LAYER', desc: 'Pydantic schemas · Indic Soundex · libpostal address parsing · PAN/GSTIN validation · PII scrambling before LLM', color: 'border-purple-400 dark:border-purple-600', titleColor: 'text-purple-600 dark:text-purple-400', arrow: '' },
  { title: 'ENTITY RESOLUTION (Part A)', desc: 'Blocking (LSH + phonetic) → LightGBM scoring → Isotonic calibration → Verdict → UBID mint', color: 'border-cyan-400 dark:border-cyan-600', titleColor: 'text-cyan-600 dark:text-cyan-400', arrow: '' },
  { title: 'DATABASE CORE (PostgreSQL 15 + RLS)', desc: 'ubid_registry · source_records · linkage_decisions · review_queue · activity_events · vitality_snapshots · audit_log', color: 'border-green-500 dark:border-green-600', titleColor: 'text-green-700 dark:text-green-400', arrow: '' },
]

const STACK = [
  ['Message Broker', 'Apache Kafka', 'text-blue-600 dark:text-blue-400'],
  ['Database', 'PostgreSQL 15 + RLS', 'text-green-700 dark:text-green-400'],
  ['Entity Resolution', 'LightGBM + SHAP', 'text-cyan-700 dark:text-cyan-400'],
  ['Stream Processing', 'Faust (Python)', 'text-purple-600 dark:text-purple-400'],
  ['AI Assistant', 'LLM · Llama 3', 'text-amber-600 dark:text-amber-400'],
  ['Fuzzy Matching', 'rapidfuzz + jellyfish', 'text-gray-700 dark:text-gray-300'],
  ['Address Parsing', 'libpostal', 'text-gray-700 dark:text-gray-300'],
  ['Dashboard', 'Next.js 14 + Tailwind', 'text-orange-600 dark:text-orange-400'],
]

const TABLES = ['ubid_registry','source_records','ubid_source_links','linkage_decisions','review_queue','reviewer_actions','activity_events','vitality_snapshots','audit_log']

export default function ArchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">System Architecture</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">SETU is a sidecar — source systems are read-only. No schema changes, no migrations, no agents on source DBs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Layer diagram */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Layer Diagram</h2>
          <div className="space-y-1">
            {LAYERS.map((l, i) => (
              <div key={l.title}>
                <div className={`border ${l.color} rounded-lg p-3 hover:shadow-sm transition-shadow`}>
                  <div className={`text-xs font-bold uppercase tracking-wide ${l.titleColor} mb-1`}>{l.title}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">{l.desc}</div>
                </div>
                {i < LAYERS.length - 1 && (
                  <div className="text-center text-gray-400 dark:text-gray-500 text-xs py-0.5">
                    ↓ {l.arrow}
                  </div>
                )}
              </div>
            ))}
            <div className="text-center text-gray-400 dark:text-gray-500 text-xs py-0.5">↓</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="border border-orange-300 dark:border-orange-700 rounded-lg p-3">
                <div className="text-xs font-bold uppercase text-orange-600 dark:text-orange-400 mb-1">ACTIVITY ENGINE (Part B)</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Faust · decay scoring · Active/Dormant/Closed</div>
              </div>
              <div className="border border-purple-300 dark:border-purple-700 rounded-lg p-3">
                <div className="text-xs font-bold uppercase text-purple-600 dark:text-purple-400 mb-1">REVIEWER DASHBOARD</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Next.js 14 · Realtime subscriptions · SHAP</div>
              </div>
            </div>
            <div className="text-center text-gray-400 dark:text-gray-500 text-xs py-0.5">↓</div>
            <div className="border border-orange-300 dark:border-orange-700 rounded-lg p-3">
              <div className="text-xs font-bold uppercase text-orange-600 dark:text-orange-400 mb-1">QUERY API</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Next.js API Routes · /ubids · /vitality · /query · /stats · /ai</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Tech stack */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Tech Stack</h2>
            <div className="space-y-1.5">
              {STACK.map(([label, val, cls]) => (
                <div key={label} className="flex justify-between items-center py-1.5 px-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{label}</span>
                  <strong className={cls}>{val}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Non-negotiables */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Hard Non-Negotiables</h2>
            <div className="space-y-2 text-sm">
              {[
                'Source systems are read-only — no schema changes, no migrations',
                'All LLM calls use scrambled data — zero raw PII',
                'Every decision is explainable (SHAP) and reversible (split action)',
                'Reviewer workflow is first-class, not a fallback',
              ].map(t => (
                <div key={t} className="flex gap-2">
                  <span className="text-green-600 dark:text-green-400 flex-shrink-0">✓</span>
                  <span className="text-gray-700 dark:text-gray-300">{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* DB tables */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />DB Schema Tables</h2>
            <div className="flex flex-wrap gap-1.5">
              {TABLES.map(t => (
                <span key={t} className="font-mono text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded">{t}</span>
              ))}
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-3">Extensions: pg_trgm · fuzzystrmatch · pgcrypto · pg_cron</div>
          </div>
        </div>
      </div>
    </div>
  )
}
