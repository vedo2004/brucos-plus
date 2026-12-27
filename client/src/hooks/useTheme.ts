import { useEffect, useState } from 'react'
import type { Theme } from '../theme/theme'

// The theme is an attribute on <html> (theme.ts), not React state, so we read it from there
function readTheme(): Theme {
  return document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'dark' : 'light'
}

// UI-11: the current theme, for components that CSS variables can't reach (the Google map).
// The component renders again when the theme changes.
export function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    // A MutationObserver calls its function every time the watched attribute changes
    const observer = new MutationObserver(() => setTheme(readTheme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] })
    return () => observer.disconnect() // stop watching when the component leaves the page
  }, [])

  return theme
}
