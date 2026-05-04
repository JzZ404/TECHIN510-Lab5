import { Suspense } from 'react'
import ReviewContent from './ReviewContent'

export default function ReviewPage() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
      <ReviewContent />
    </Suspense>
  )
}
