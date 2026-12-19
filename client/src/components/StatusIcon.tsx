// UI-03: the round icon at the top of a message card. It draws itself once when the page opens,
// with the same trick as the home page skyline: pathLength={1} makes every line 1 long, and the
// CSS (.status-icon in index.css) moves stroke-dashoffset from 1 (hidden) to 0 (drawn).
type Props = {
  name: 'mail'
}

export default function StatusIcon({ name }: Props) {
  return (
    <svg className="status-icon" viewBox="0 0 56 56" aria-hidden="true">
      {/* The ring: starts at the top and goes once around, clockwise */}
      <path className="icon-line" d="M28 2 A26 26 0 1 1 28 54 A26 26 0 1 1 28 2" pathLength={1} />

      {name === 'mail' && (
        <>
          {/* The envelope, then its flap */}
          <path className="icon-line icon-mark" d="M16 19 H40 V37 H16 Z" pathLength={1} />
          <path className="icon-line icon-mark-2" d="M16 20 L28 29 L40 20" pathLength={1} />
        </>
      )}
    </svg>
  )
}