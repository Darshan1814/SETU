import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '@/components/Sidebar'
import Topbar from '@/components/Topbar'
import Ticker from '@/components/Ticker'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SETU — Karnataka Business Identity Fabric',
  description: 'State Enterprise Tagging & Unification',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 min-h-screen`}>
        <script dangerouslySetInnerHTML={{__html:`
          (function(){
            const t=localStorage.getItem('setu-theme');
            if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches))
              document.documentElement.classList.add('dark');
          })()
        `}} />
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col ml-0 md:ml-60 min-w-0">
            <Topbar />
            <Ticker />
            <main className="flex-1 p-4 md:p-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
