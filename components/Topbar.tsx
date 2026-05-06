'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TITLES: Record<string, [string, string]> = {
  '/':         ['Overview', 'Live system dashboard'],
  '/ubid':     ['UBID Registry', 'Unique Business Identifiers'],
  '/vitality': ['Vitality Engine', 'Active · Dormant · Closed classification'],
  '/review':   ['Review Queue', 'Human-in-the-loop entity resolution'],
  '/query':    ['Query API', 'Cross-department intelligence queries'],
  '/ai':       ['SETU AI', 'AI-powered business intelligence'],
  '/arch':     ['Architecture', 'System design & tech stack'],
}

const NAV = [
  { href: '/', icon: '📊', label: 'Overview' },
  { href: '/ubid', icon: '🪪', label: 'UBID' },
  { href: '/vitality', icon: '💓', label: 'Vitality' },
  { href: '/review', icon: '🔍', label: 'Review' },
  { href: '/query', icon: '🔎', label: 'Query' },
  { href: '/ai', icon: '🤖', label: 'AI' },
  { href: '/arch', icon: '🏗️', label: 'Arch' },
]

export default function Topbar() {
  const path = usePathname()
  const [dark, setDark] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
  }, [])

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark')
    localStorage.setItem('setu-theme', isDark ? 'dark' : 'light')
    setDark(isDark)
  }

  const [title, sub] = TITLES[path] || ['SETU', '']

  return (
    <>
      <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 h-14 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button className="md:hidden text-gray-600 dark:text-gray-300 text-xl" onClick={() => setMobileOpen(v => !v)}>☰</button>
          <div>
            <div className="font-bold text-gray-900 dark:text-gray-100 text-sm leading-tight">{title}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{sub}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 pulse inline-block" />Live
          </span>
          <button onClick={toggleTheme}
            className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-full hover:border-amber-400 transition-colors">
            {dark ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </header>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-60 bg-gray-900 flex flex-col">
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-800">
              <span className="bg-gradient-to-br from-amber-400 to-orange-500 text-black font-black text-sm px-2 py-0.5 rounded-md">SETU</span>
              <button onClick={() => setMobileOpen(false)} className="text-gray-400 text-xl">✕</button>
            </div>
            <nav className="flex-1 py-2">
              {NAV.map(n => (
                <Link key={n.href} href={n.href} onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium
                    ${path === n.href ? 'text-amber-400 bg-amber-400/10' : 'text-gray-400 hover:text-gray-100'}`}>
                  <span>{n.icon}</span>{n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  )
}
