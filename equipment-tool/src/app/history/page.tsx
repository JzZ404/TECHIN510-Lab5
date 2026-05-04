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

  if (loading) return <p className="text-gray-500">Loading…</p>
  if (error) {
    return (
      <p className="text-red-600 bg-red-50 border border-red-200 rounded p-3">{error}</p>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Import History</h1>
      {imports.length === 0 ? (
        <p className="text-gray-500">No imports yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Filename</th>
                <th className="px-4 py-3 font-medium">Rows</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y bg-white">
              {imports.map((imp) => (
                <tr key={imp.id}>
                  <td className="px-4 py-3">{imp.filename}</td>
                  <td className="px-4 py-3">{imp.row_count}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(imp.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 flex gap-4">
                    <a href={`/review?import_id=${imp.id}`} className="text-blue-600 hover:underline">
                      Review
                    </a>
                    <a href={`/api/export/${imp.id}`} className="text-green-600 hover:underline">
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
