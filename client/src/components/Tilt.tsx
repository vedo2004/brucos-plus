import { useRef, type PointerEvent, type ReactNode } from 'react'
import { useReveal } from '../hooks/useReveal'

const MAX_ANGLE = 6 // degrees, reached at the edge of the card

type Props = {
  className: string // the look of the part that leans, e.g. "card h-100"
  children: ReactNode
  flat?: boolean // true = the card lies still, e.g. while someone types in it
}

// UI-06: a card that leans gently with the mouse. The outer box stays still and measures where the
// mouse is; only the inner box turns (.tilt in index.css).
export default function Tilt({ className, children, flat=false }: Props) {
  const inner = useRef<HTMLDivElement>(null)
  const seen = useReveal(inner) // UI-07: the card rises in once it is scrolled into view

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (flat || event.pointerType !== 'mouse') return // a finger doesn't hover

    // Where the mouse is: -1 = left / top edge, 0 = middle, 1 = right / bottom edge
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 2 - 1
    const y = ((event.clientY - box.top) / box.height) * 2 - 1

    inner.current?.style.setProperty('--tilt-x', `${-y * MAX_ANGLE}deg`)
    inner.current?.style.setProperty('--tilt-y', `${x * MAX_ANGLE}deg`)
  }

  // Without the two angles the card lies flat again
  function handleLeave() {
    inner.current?.style.removeProperty('--tilt-x')
    inner.current?.style.removeProperty('--tilt-y')
  }

  return (
    <div className="h-100" onPointerMove={handleMove} onPointerLeave={handleLeave}>
      <div className={`tilt reveal-card ${flat ? 'tilt-flat' : ''} ${seen ? '' : 'waiting'} ${className}`} ref={inner}>
        {children}
      </div>
    </div>
  )
}