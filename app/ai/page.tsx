'use client'
import { useState, useEffect, useRef } from 'react'

interface Msg { role: 'user' | 'assistant'; content: string }

const QUICK = [
  'How many active businesses are in pincode 560058?',
  'What does a vitality score of 42.7 mean?',
  'Explain the entity resolution pipeline',
  'What are the risks of a wrong UBID merge?',
  'Which departments have the most source records?',
]

export default function AIPage() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState({})
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(stats => {
      setContext(stats)
      setMsgs([{ role: 'assistant', content:
        `Hello! I'm SETU AI. I have live access to your Karnataka business registry:\n\n` +
        `📊 ${stats.total?.toLocaleString()} total UBIDs\n` +
        `✅ ${stats.active?.toLocaleString()} active · ⚠️ ${stats.dormant?.toLocaleString()} dormant · 🚫 ${stats.closed?.toLocaleString()} closed\n` +
        `🔍 ${stats.queue} items in review queue · 📈 Avg score: ${stats.avg_score}\n\n` +
        `Ask me anything about business vitality, compliance gaps, or entity resolution.`
      }])
    }).catch(() => {
      setMsgs([{ role: 'assistant', content: "Hello! I'm SETU AI. Unable to connect to the database — check your connection." }])
    })
  }, [])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])

  async function send(text?: string) {
    const msg = text ?? input.trim()
    if (!msg || loading) return
    setInput('')
    const newMsgs: Msg[] = [...msgs, { role: 'user', content: msg }]
    setMsgs(newMsgs)
    setLoading(true)

    // Add placeholder
    setMsgs(prev => [...prev, { role: 'assistant', content: '' }])

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMsgs.slice(-12), context }),
      })
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let full = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value)
        setMsgs(prev => [...prev.slice(0, -1), { role: 'assistant', content: full }])
      }
    } catch (e) {
      setMsgs(prev => [...prev.slice(0, -1), { role: 'assistant', content: 'Error connecting to AI service.' }])
    }
    setLoading(false)
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">SETU AI</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">AI-powered business intelligence assistant with live database context.</p>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm flex flex-col" style={{height:'60vh'}}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-2.5 rounded-xl text-sm whitespace-pre-wrap leading-relaxed
                ${m.role === 'user'
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-900 dark:text-amber-100 border border-amber-200 dark:border-amber-800'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700'}`}>
                {m.content || <span className="spinner" />}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 dark:border-gray-800 p-3 flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
            disabled={loading}
            className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
            placeholder="Ask about business vitality, compliance, entity resolution…" />
          <button onClick={() => send()} disabled={loading || !input.trim()}
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold px-4 py-2 rounded-lg text-sm hover:opacity-90 disabled:opacity-50">
            {loading ? <span className="spinner" /> : '→'}
          </button>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK.map(q => (
          <button key={q} onClick={() => send(q)} disabled={loading}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-xs px-3 py-1.5 rounded-full hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors disabled:opacity-50">
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
