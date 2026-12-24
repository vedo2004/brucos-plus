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
