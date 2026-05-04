import { createClient } from '@supabase/supabase-js'
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv

loadEnvConfig(process.cwd())

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const events = [
  {
    title: 'Intro to 3D Printing',
    description: 'Hands-on workshop with FDM printers.',
    category: 'Workshop',
    event_date: '2026-05-10',
    location: 'Makerspace, GIX',
  },
  {
    title: 'Laser Cutter Basics',
    description: 'Learn to use the Epilog laser cutter safely.',
    category: 'Workshop',
    event_date: '2026-05-12',
    location: 'Makerspace, GIX',
  },
  {
    title: 'Soldering Workshop',
    description: 'Build a small circuit from scratch with provided components.',
    category: 'Workshop',
    event_date: '2026-05-22',
    location: 'Makerspace, GIX',
  },
  {
    title: 'Career Panel: Tech PM',
    description: 'Product managers from Google, Amazon, and Meta share their journeys.',
    category: 'Career Panel',
    event_date: '2026-05-14',
    location: 'Room 208, GIX',
  },
  {
    title: 'Resume Review Night',
    description: 'Peer review sessions with UW career advisors.',
    category: 'Career Panel',
    event_date: '2026-05-27',
    location: 'Room 210, GIX',
  },
  {
    title: 'Guest Lecture: Embodied AI',
    description: 'Dr. Li discusses the future of embodied intelligence and physical agents.',
    category: 'Guest Lecture',
    event_date: '2026-05-16',
    location: 'Auditorium, GIX',
  },
  {
    title: 'Guest Lecture: Human-Robot Interaction',
    description: 'Research overview on social robotics and affective computing.',
    category: 'Guest Lecture',
    event_date: '2026-05-23',
    location: 'Room 108, GIX',
  },
  {
    title: 'End-of-Quarter BBQ',
    description: 'Celebrate the end of the quarter with your cohort.',
    category: 'Social',
    event_date: '2026-05-20',
    location: 'GIX Terrace',
  },
  {
    title: 'Movie Night: Her',
    description: 'Watch and discuss the 2013 film about AI companionship.',
    category: 'Social',
    event_date: '2026-06-02',
    location: 'Lounge, GIX',
  },
  {
    title: 'Spring Hackathon Kickoff',
    description: '48-hour design sprint. Form teams, get prompts, build something.',
    category: 'Other',
    event_date: '2026-05-30',
    location: 'GIX Main Hall',
  },
] satisfies Array<{
  title: string
  description: string
  category: 'Workshop' | 'Guest Lecture' | 'Career Panel' | 'Social' | 'Other'
  event_date: string
  location: string
}>

async function seed() {
  const { error } = await supabase.from('events').insert(events)

  if (error) {
    console.error('Seed failed:', error.message)
    process.exit(1)
  }

  console.log(`Seeded ${events.length} events successfully.`)
}

seed()
