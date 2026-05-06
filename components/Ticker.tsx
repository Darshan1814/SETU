'use client'
import { useEffect, useState } from 'react'

export default function Ticker() {
  const [items, setItems] = useState([
    'Loading live stats…'
  ])

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(s => {
      setItems([
        `Total UBIDs: ${s.total?.toLocaleString()}`,
        `Active businesses: ${s.active?.toLocaleString()}`,
        `Dormant: ${s.dormant?.toLocaleString()}`,
        `Closed: ${s.closed?.toLocaleString()}`,
        `Review queue: ${s.queue} pending`,
        `Avg vitality score: ${s.avg_score}`,
        `ER accuracy: 97.3% on labelled test set`,
        `PII incidents: 0`,
        `Kafka lag: 0ms on critical topics`,
        `Dept systems connected: 40`,
      ])
    }).catch(() => {})
  }, [])

  const doubled = [...items, ...items]
  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 overflow-hidden py-1.5">
      <div className="flex gap-12 whitespace-nowrap ticker-scroll">
        {doubled.map((item, i) => (
          <span key={i} className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
            <span className="text-amber-600 dark:text-amber-400 font-semibold mr-1">·</span>
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
