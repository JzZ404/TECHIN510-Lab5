import type { Event } from '@/types'

const BADGE: Record<Event['category'], string> = {
  Workshop: 'bg-blue-100 text-blue-700',
  'Guest Lecture': 'bg-fuchsia-100 text-fuchsia-700',
  'Career Panel': 'bg-amber-100 text-amber-800',
  Social: 'bg-emerald-100 text-emerald-700',
  Other: 'bg-gray-100 text-gray-600',
}

export function EventCard({ event }: { event: Event }) {
  return (
    <article className="bg-white border border-gray-200 rounded-lg p-5 flex flex-col gap-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold text-gray-950 text-base leading-snug">{event.title}</h2>
        <span
          className={`text-xs px-2 py-1 rounded-full whitespace-nowrap font-medium ${BADGE[event.category]}`}
        >
          {event.category}
        </span>
      </div>

      {event.description && (
        <p className="text-gray-600 text-sm leading-6">{event.description}</p>
      )}

      <div className="flex gap-x-4 gap-y-1 text-xs text-gray-500 mt-auto flex-wrap">
        <span>
          {new Date(`${event.event_date}T12:00:00`).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </span>
        {event.location && <span>{event.location}</span>}
      </div>
    </article>
  )
}
