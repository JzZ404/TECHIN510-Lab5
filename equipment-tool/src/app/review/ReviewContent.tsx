'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { EquipmentItem } from '@/types'

export default function ReviewContent() {
  const params = useSearchParams()
  const importId = params.get('import_id')
  const [items, setItems] = useState<EquipmentItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!importId) {
      setError('No import ID in URL.')
      setLoading(false)
      return
    }
    fetch(`/api/imports/${importId}/items`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((data: EquipmentItem[]) => {
        setItems(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load items. Please try again.')
        setLoading(false)
      })
  }, [importId])

  async function handleOverride(id: string, value: string) {
    const override_routing = value === '' ? null : (value as 'MKSP' | 'IT')
    const res = await fetch(`/api/items/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ override_routing }),
    })
    if (res.ok) {
      const updated: EquipmentItem = await res.json()
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
    }
  }

  if (loading) return <p className="text-gray-500">Loading…</p>
  if (error) {
    return (
      <p className="text-red-600 bg-red-50 border border-red-200 rounded p-3">{error}</p>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Review & Override</h1>
        <a
          href={`/api/export/${importId}`}
          className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 text-sm font-medium"
        >
          Export BlueTally CSV
        </a>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Asset ID</th>
              <th className="px-4 py-3 font-medium">Original Name</th>
              <th className="px-4 py-3 font-medium">Cleaned Name</th>
              <th className="px-4 py-3 font-medium">Auto Route</th>
              <th className="px-4 py-3 font-medium">Override</th>
              <th className="px-4 py-3 font-medium">Flag</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item.id} className={item.needs_review ? 'bg-yellow-50' : 'bg-white'}>
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{item.asset_id ?? '—'}</td>
                <td className="px-4 py-3 text-gray-400 max-w-xs truncate">{item.original_name}</td>
                <td className="px-4 py-3 font-medium">{item.cleaned_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      item.routing === 'IT'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {item.routing}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={item.override_routing ?? ''}
                    onChange={(e) => handleOverride(item.id, e.target.value)}
                    className="border rounded px-2 py-1 text-sm bg-white"
                  >
                    <option value="">Auto</option>
                    <option value="MKSP">MKSP</option>
                    <option value="IT">IT</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  {item.needs_review && (
                    <span className="text-xs text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded">
                      needs review
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
