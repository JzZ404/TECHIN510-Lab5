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
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <nav className="bg-white border-b px-6 py-4 flex gap-6">
          <a href="/" className="font-semibold text-gray-900 hover:text-blue-600">Upload</a>
          <a href="/history" className="text-gray-500 hover:text-gray-900">History</a>
        </nav>
        <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  )
}
