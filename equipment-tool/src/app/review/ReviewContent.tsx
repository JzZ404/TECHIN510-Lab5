'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { EquipmentItem } from '@/types'

const ITEM_STATUSES = ['received', 'damaged', 'missing', 'needs repair', 'retired'] as const

export default function ReviewContent() {
  const params = useSearchParams()
  const importId = params.get('import_id')
  const [items, setItems] = useState<EquipmentItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')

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

  async function updateItem(id: string, payload: Partial<EquipmentItem>) {
    const res = await fetch(`/api/items/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const updated: EquipmentItem = await res.json()
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
      return true
    }
    return false
  }

  async function handleOverride(id: string, value: string) {
    const override_routing = value === '' ? null : (value as 'MKSP' | 'IT')
    await updateItem(id, { override_routing })
  }

  async function handleStatus(id: string, value: string) {
    await updateItem(id, {
      item_status: value as EquipmentItem['item_status'],
    })
  }

  function startEdit(item: EquipmentItem) {
    setEditingId(item.id)
    setDraftName(item.cleaned_name)
  }

  async function saveName(id: string) {
    const saved = await updateItem(id, { cleaned_name: draftName })
    if (saved) {
      setEditingId(null)
      setDraftName('')
    }
  }

  if (loading) return <p className="text-slate-500">Loading…</p>
  if (error) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>
    )
  }

  return (
    <div className="w-full max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#1977f3]">
            Import review
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#14386d]">
            Review & Override
          </h1>
        </div>
        <a
          href={`/api/export/${importId}`}
          className="rounded-md bg-[#1977f3] px-4 py-3 text-sm font-bold text-white shadow-[0_14px_28px_rgba(25,119,243,0.24)] hover:bg-[#0f63d8]"
        >
          Export BlueTally CSV
        </a>
      </div>

      <div className="w-full max-w-[calc(100vw-2rem)] overflow-x-auto rounded-lg border border-white/80 bg-white shadow-[0_24px_70px_rgba(52,110,190,0.16)]">
        <table className="min-w-[1080px] text-sm">
          <thead className="bg-[#f2f7ff] text-left text-[#14386d]">
            <tr>
              <th className="px-5 py-4 font-bold">Asset ID</th>
              <th className="px-5 py-4 font-bold">Original Name</th>
              <th className="px-5 py-4 font-bold">Cleaned Name</th>
              <th className="px-5 py-4 font-bold">Auto Route</th>
              <th className="px-5 py-4 font-bold">Override</th>
              <th className="px-5 py-4 font-bold">Item Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-50">
            {items.map((item) => (
              <tr key={item.id} className="bg-white">
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-500">
                  {item.asset_id ?? '—'}
                </td>
                <td className="max-w-xs truncate px-5 py-4 text-slate-400">{item.original_name}</td>
                <td className="w-[390px] px-5 py-4 font-semibold text-slate-800">
                  {editingId === item.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        maxLength={40}
                        className="w-full rounded-md border border-blue-100 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => saveName(item.id)}
                        className="rounded-md bg-[#1977f3] px-3 py-2 text-xs font-bold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md border border-blue-100 px-3 py-2 text-xs font-bold text-slate-500"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate">{item.cleaned_name}</span>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="rounded-md border border-blue-100 px-3 py-1.5 text-xs font-bold text-[#1977f3] hover:bg-blue-50"
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      item.routing === 'IT'
                        ? 'bg-blue-100 text-[#1977f3]'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {item.routing}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <select
                    value={item.override_routing ?? ''}
                    onChange={(e) => handleOverride(item.id, e.target.value)}
                    className="rounded-md border border-blue-100 bg-white px-3 py-2 text-sm font-semibold text-[#14386d] shadow-sm"
                  >
                    <option value="">Auto</option>
                    <option value="MKSP">MKSP</option>
                    <option value="IT">IT</option>
                  </select>
                </td>
                <td className="px-5 py-4">
                  <select
                    value={item.item_status ?? 'received'}
                    onChange={(e) => handleStatus(item.id, e.target.value)}
                    className="rounded-md border border-blue-100 bg-white px-3 py-2 text-sm font-semibold capitalize text-[#14386d] shadow-sm"
                  >
                    {ITEM_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
