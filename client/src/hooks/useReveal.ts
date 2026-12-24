import { useEffect, useState, type RefObject } from 'react'

// UI-07: false until the element is scrolled into view, then true for good
export function useReveal(element: RefObject<HTMLElement | null>): boolean {
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (!element.current) return

    // The browser calls this function when the element enters or leaves the window
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true)
          observer.disconnect() // once is enough, it never hides again
        }
      },
      { rootMargin: '0px 0px -60px 0px' }, // a bit late: 60px above the window's bottom edge
    )
    observer.observe(element.current)
    return () => observer.disconnect()
  }, [element])

  return seen
}