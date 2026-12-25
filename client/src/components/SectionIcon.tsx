import type { SectionKey } from '../sections'

type Props = {
  name: SectionKey
}

// UI-09: a small line drawing for each section
export default function SectionIcon({ name }: Props) {
  return (
    <svg className="section-icon" viewBox="0 0 24 24" aria-hidden="true">
      {name === 'dormitories' && <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" />}
      {name === 'student-life' && <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />}
      {name === 'scholarships' && <path d="M2 9l10-5 10 5-10 5L2 9ZM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6" />}
      {name === 'instructions' && <path d="M12 6.5C10 5 7 4.5 3 4.5V18c4 0 7 .5 9 2 2-1.5 5-2 9-2V4.5c-4 0-7 .5-9 2ZM12 6.5V20" />}
    </svg>
  )
}