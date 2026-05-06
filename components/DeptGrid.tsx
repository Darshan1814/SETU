'use client'
import { useEffect, useState } from 'react'

const DEPTS = [
  { code: 'SHOP_EST',    name: 'Shop Establishment', icon: '🏪' },
  { code: 'FACTORIES',   name: 'Factories Dept',      icon: '🏭' },
  { code: 'LABOUR',      name: 'Labour Dept',          icon: '👷' },
  { code: 'KSPCB',       name: 'KSPCB',                icon: '🌿' },
  { code: 'BESCOM',      name: 'BESCOM/ESCOMs',        icon: '⚡' },
  { code: 'BWSSB',       name: 'BWSSB',                icon: '💧' },
  { code: 'FIRE',        name: 'Fire Dept',            icon: '🔥' },
  { code: 'FOOD_SAFETY', name: 'Food Safety',          icon: '🍽️' },
]

export default function DeptGrid() {
  const [counts, setCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    fetch('/api/dept-counts').then(r => r.json()).then(setCounts).catch(() => {})
  }, [])

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {DEPTS.map(d => (
        <div key={d.code} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-center hover:border-amber-400 transition-colors">
          <div className="text-2xl mb-1">{d.icon}</div>
          <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1 leading-tight">{d.name}</div>
          <div className="text-lg font-black text-amber-600 dark:text-amber-400">
            {counts[d.code] !== undefined ? counts[d.code].toLocaleString() : <span className="spinner" />}
          </div>
          <div className="text-xs text-gray-400 dark:text-gray-500">records</div>
        </div>
      ))}
    </div>
  )
}
