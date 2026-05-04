'use client'

import { useEffect, useState } from 'react'
import { CategoryFilter } from '@/components/CategoryFilter'
import { EventCard } from '@/components/EventCard'
import type { Event } from '@/types'

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const url =
      category === 'All'
        ? '/api/events'
        : `/api/events?category=${encodeURIComponent(category)}`

    fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Unable to load events')
        }
        return res.json()
      })
      .then((data: Event[]) => {
        setEvents(data)
        setLoading(false)
      })
      .catch(() => {
        setEvents([])
        setError('Unable to load events. Please try again.')
        setLoading(false)
      })
  }, [category, retryCount])

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <p className="text-sm text-gray-600">
          Browse workshops, guest lectures, panels, and social events around GIX.
        </p>
        <CategoryFilter value={category} onChange={setCategory} />
      </section>

      {loading && <p className="text-gray-500">Loading events...</p>}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between gap-4">
          <p className="text-red-700 text-sm">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="text-red-700 text-sm underline whitespace-nowrap"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="text-gray-500 text-center py-12">No events in this category.</p>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  )
}
