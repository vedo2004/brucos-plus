export type Theme = 'light' | 'dark'

const THEME_KEY = 'brucos_theme'

// The saved choice, or the computer's setting if the user never chose.
export function getInitialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') {
    return saved
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Switch the whole page and remember the choice.
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-bs-theme', theme)
  localStorage.setItem(THEME_KEY, theme)
}


// UI-04: the same, but the old look fades smoothly into the new one.
export function switchTheme(theme: Theme): void {
  if (!document.startViewTransition) {
    applyTheme(theme) // an older browser: switch at once
    return
  }
  document.startViewTransition(() => applyTheme(theme))
}