'use client'

import { useEffect, useState } from 'react'
import type { Import } from '@/types'

export default function HistoryPage() {
  const [imports, setImports] = useState<Import[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/imports')
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((data: Import[]) => {
        setImports(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load import history.')
        setLoading(false)
      })
  }, [])

  if (loading) return <p className="text-slate-500">Loading…</p>
  if (error) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>
    )
  }

  return (
    <div className="w-full max-w-5xl">
      <div className="mb-6">
        <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#1977f3]">
          Saved imports
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-[#14386d]">
          Import History
        </h1>
      </div>

      {imports.length === 0 ? (
        <p className="rounded-lg border border-white/80 bg-white p-8 text-center text-slate-500 shadow-[0_24px_70px_rgba(52,110,190,0.16)]">
          No imports yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-white/80 bg-white shadow-[0_24px_70px_rgba(52,110,190,0.16)]">
          <table className="w-full text-sm">
            <thead className="bg-[#f2f7ff] text-left text-[#14386d]">
              <tr>
                <th className="px-5 py-4 font-bold">Filename</th>
                <th className="px-5 py-4 font-bold">Rows</th>
                <th className="px-5 py-4 font-bold">Date</th>
                <th className="px-5 py-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50 bg-white">
              {imports.map((imp) => (
                <tr key={imp.id}>
                  <td className="px-5 py-4 font-semibold text-slate-800">{imp.filename}</td>
                  <td className="px-5 py-4 text-slate-500">{imp.row_count}</td>
                  <td className="px-5 py-4 text-slate-500">
                    {new Date(imp.created_at).toLocaleDateString()}
                  </td>
                  <td className="flex gap-4 px-5 py-4">
                    <a
                      href={`/review?import_id=${imp.id}`}
                      className="font-bold text-[#1977f3] hover:underline"
                    >
                      Review
                    </a>
                    <a
                      href={`/api/export/${imp.id}`}
                      className="font-bold text-emerald-600 hover:underline"
                    >
                      Export
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
