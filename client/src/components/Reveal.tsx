import { useRef, type ReactNode } from 'react'
import { useReveal } from '../hooks/useReveal'

type Props = {
  className?: string
  children: ReactNode
}

// UI-07: a box whose children rise and fade in one by one, once it is scrolled into view.
// The animation is in index.css (.reveal-list); "waiting" keeps the children hidden until then.
export default function Reveal({ className = '', children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const seen = useReveal(box)

  return (
    <div className={`reveal-list ${seen ? '' : 'waiting'} ${className}`} ref={box}>
      {children}
    </div>
  )
}