import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GIX Events',
  description: 'Upcoming events at the Global Innovation Exchange',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 min-h-screen`}>
        <header className="bg-white border-b border-gray-200 px-5 py-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-bold text-lg text-gray-950">GIX Events</h1>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  )
}
