// UI-03: the round icon at the top of a message card. It draws itself once when the page opens,
// with the same trick as the home page skyline: pathLength={1} makes every line 1 long, and the
// CSS (.status-icon in index.css) moves stroke-dashoffset from 1 (hidden) to 0 (drawn).
type Props = {
  name: 'mail' | 'check' | 'alert' | 'wait'
}

export default function StatusIcon({ name }: Props) {
  // "alert" gets one more class: the whole icon shakes once after it is drawn
  const className = name === 'alert' ? 'status-icon status-icon-alert' : 'status-icon'

  return (
    <svg className={className} viewBox="0 0 56 56" aria-hidden="true">
      {/* The ring: starts at the top and goes once around, clockwise */}
      <path className="icon-line" d="M28 2 A26 26 0 1 1 28 54 A26 26 0 1 1 28 2" pathLength={1} />

      {name === 'mail' && (
        <>
          {/* The envelope, then its flap */}
          <path className="icon-line icon-mark" d="M16 19 H40 V37 H16 Z" pathLength={1} />
          <path className="icon-line icon-mark-2" d="M16 20 L28 29 L40 20" pathLength={1} />
        </>
      )}

      {/* A tick: down to the bottom point, then up to the right */}
      {name === 'check' && <path className="icon-line icon-mark" d="M18 29 L25 36 L39 21" pathLength={1} />}

      {name === 'alert' && (
        <>
          {/* An exclamation mark: the line, then the dot */}
          <path className="icon-line icon-mark" d="M28 17 V31" pathLength={1} />
          <circle className="icon-dot" cx="28" cy="38" r="1.8" />
        </>
      )}

        {name === 'wait' && (
        <>
          {/* Three dots that keep pulsing, one after the other ("still working on it") */}
          <circle className="icon-wait" cx="19" cy="28" r="2.5" />
          <circle className="icon-wait icon-wait-2" cx="28" cy="28" r="2.5" />
          <circle className="icon-wait icon-wait-3" cx="37" cy="28" r="2.5" />
        </>
      )}
    </svg>
  )
}