import type { ReactNode } from 'react'

// The drawing next to each heading (24 × 24, only lines)
const ICONS = {
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5M12 8h.01',
  person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5',
  document: 'M6 3h8l5 5v13H6ZM14 3v5h5M9 13h7M9 17h5',
  place: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  warning: 'M12 4 2.5 20h19ZM12 10v4M12 17h.01',
  calendar: 'M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4',
  book: 'M12 6.5C10 5 7 4.5 3 4.5V18c4 0 7 .5 9 2 2-1.5 5-2 9-2V4.5c-4 0-7 .5-9 2ZM12 6.5V20',
  study: 'm2 9 10-5 10 5-10 5ZM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5',
  star: 'm12 3 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8Z',
  building: 'M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3',
  bed: 'M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  grid: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z',
}
export type DetailIcon = keyof typeof ICONS

type Props = {
  icon: DetailIcon
  title: string
  lead?: boolean // the first text on the page: a bit bigger
  important?: boolean // gold, so nobody misses it
  children: ReactNode
}

// UI-12: one part of a detail page: the heading on the left, the text on the right (on phones above it)
export default function DetailSection({ icon, title, lead, important, children }: Props) {
  return (
    <section className={important ? 'detail-section detail-important' : 'detail-section'}>
      <h2 className="h5">
        <svg className="dd-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICONS[icon]} />
        </svg>
        {title}
      </h2>
      <div className={lead ? 'detail-text detail-lead' : 'detail-text'}>{children}</div>
    </section>
  )
}