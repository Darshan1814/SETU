'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/',          icon: '📊', label: 'Overview' },
  { href: '/ubid',      icon: '🪪', label: 'UBID Registry' },
  { href: '/vitality',  icon: '💓', label: 'Vitality Engine' },
  { href: '/review',    icon: '🔍', label: 'Review Queue' },
  { href: '/query',     icon: '🔎', label: 'Query API' },
  { href: '/ai',        icon: '🤖', label: 'SETU AI' },
  { href: '/arch',      icon: '🏗️', label: 'Architecture' },
]

export default function Sidebar() {
  const path = usePathname()
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed top-0 left-0 bottom-0 w-60 bg-gray-900 dark:bg-gray-950 flex-col z-50 border-r border-gray-800">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-800">
          <span className="bg-gradient-to-br from-amber-400 to-orange-500 text-black font-black text-sm px-2 py-0.5 rounded-md">SETU</span>
          <div>
            <div className="text-sm font-bold text-gray-100">Karnataka KCI</div>
            <div className="text-xs text-gray-500">Business Identity Fabric</div>
          </div>
        </div>
        <nav className="flex-1 py-2">
          {NAV.map(n => (
            <Link key={n.href} href={n.href}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors relative
                ${path === n.href
                  ? 'text-amber-400 bg-amber-400/10 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-amber-400'
                  : 'text-gray-400 hover:text-gray-100 hover:bg-white/5'}`}>
              <span className="w-5 text-center">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-gray-800">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-green-500 pulse inline-block" />
            Live · 40 dept systems
          </div>
          <div className="text-xs text-gray-600 mt-1">Database + AI connected</div>
        </div>
      </aside>

      {/* Mobile: handled by Topbar hamburger */}
    </>
  )
}
