import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { AuthProvider } from './context/AuthContext'
import { PendingRequestsProvider } from './context/PendingRequestsContext'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import '@fontsource-variable/manrope'
import '@fontsource-variable/oswald'
import './index.css'
import { applyTheme, getInitialTheme } from './theme/theme'
import App from './App'

applyTheme(getInitialTheme())

// The "Please fill out this field" popup: we scroll to the field ourselves, to the middle of the screen.
// Bootstrap's smooth scrolling made Chrome lose the popup, and the navbar could cover the field.
document.addEventListener(
  'invalid',
  (event) => {
    const field = event.target as HTMLInputElement
    // Every empty field reports itself, but the popup shows only on the form's first one
    const first = field.form?.querySelector('input:invalid, textarea:invalid')
    if (field !== first) return
    field.scrollIntoView({ block: 'center', behavior: 'instant' })

    // Firefox leaves the popup in place while you scroll, so there the first scroll closes it
    if (!navigator.userAgent.includes('Firefox')) return
    const close = () => field.blur()
    window.addEventListener('wheel', close, { once: true, passive: true })
    window.addEventListener('touchmove', close, { once: true, passive: true })
  },
  true, // "invalid" doesn't bubble up, so we catch it on the way down
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
  <BrowserRouter>
  <AuthProvider>
    <PendingRequestsProvider>
      <App />
    </PendingRequestsProvider>
  </AuthProvider>
  </BrowserRouter>
  </StrictMode>,
)
