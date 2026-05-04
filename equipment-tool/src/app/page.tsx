'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function UploadPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) {
      setError('Please select a CSV file.')
      return
    }
    if (!file.name.endsWith('.csv')) {
      setError('File must be a .csv file.')
      return
    }
    setLoading(true)
    setError(null)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/process', { method: 'POST', body: formData })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Processing failed.')
        return
      }
      router.push(`/review?import_id=${json.import_id}`)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-6">
        <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#1977f3]">
          BlueTally prep
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-[#14386d]">
          Equipment Return Upload
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
          Upload a CSV with columns{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-[#14386d] shadow-sm">asset_id</code>{' '}
          and{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-[#14386d] shadow-sm">
            product_name
          </code>{' '}
          or Description.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-white/80 bg-white p-6 shadow-[0_24px_70px_rgba(52,110,190,0.16)] sm:p-8"
      >
        <div className="rounded-lg border-2 border-dashed border-blue-100 bg-[#f8fbff] p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-lg bg-blue-50 text-3xl font-bold text-[#1977f3]">
            CSV
          </div>
          <p className="mb-5 text-sm font-semibold text-[#14386d]">
            Select the returned equipment CSV
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-[#1977f3] file:px-4 file:py-2.5 file:font-semibold file:text-white hover:file:bg-[#0f63d8]"
          />
        </div>

        {error && (
          <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full rounded-md bg-[#1977f3] px-4 py-3 font-bold text-white shadow-[0_14px_28px_rgba(25,119,243,0.28)] hover:bg-[#0f63d8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Processing…' : 'Process CSV'}
        </button>
      </form>
    </div>
  )
}
