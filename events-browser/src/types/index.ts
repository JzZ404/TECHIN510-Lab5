export interface Event {
  id: string
  title: string
  description: string | null
  category: 'Workshop' | 'Guest Lecture' | 'Career Panel' | 'Social' | 'Other'
  event_date: string
  location: string | null
  created_at: string
}
