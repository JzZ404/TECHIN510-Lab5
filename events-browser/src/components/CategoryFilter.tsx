const CATEGORIES = ['All', 'Workshop', 'Guest Lecture', 'Career Panel', 'Social', 'Other']

interface Props {
  value: string
  onChange: (value: string) => void
}

export function CategoryFilter({ value, onChange }: Props) {
  return (
    <div className="flex gap-2 flex-wrap" aria-label="Event categories">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={`min-h-10 px-4 py-2 rounded-md text-sm border transition-colors ${
            value === category
              ? 'bg-gray-950 text-white border-gray-950'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
