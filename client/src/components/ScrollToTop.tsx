import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router'

// A new page starts at the top. Only the path counts, so changing tabs or filters (?tab=…) doesn't scroll
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
