import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GIX Equipment Return Tool',
  description: 'Clean and route returned equipment for BlueTally import',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-[#eef5ff] text-slate-900`}>
        <nav className="px-4 py-5">
          <div className="mx-auto flex max-w-5xl items-center justify-between rounded-lg border border-white/80 bg-white/90 px-5 py-3 shadow-[0_18px_45px_rgba(52,110,190,0.12)] backdrop-blur">
            <a href="/" className="text-base font-extrabold tracking-tight text-[#14386d]">
              GIX Returns
            </a>
            <div className="flex gap-2">
              <a
                href="/"
                className="rounded-md px-3 py-2 text-sm font-semibold text-[#1977f3] hover:bg-blue-50"
              >
                Upload
              </a>
              <a
                href="/history"
                className="rounded-md px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-blue-50 hover:text-[#1977f3]"
              >
                History
              </a>
            </div>
          </div>
        </nav>
        <main className="mx-auto flex w-full max-w-6xl justify-center px-4 py-8 sm:py-12">
          {children}
        </main>
      </body>
    </html>
  )
}
