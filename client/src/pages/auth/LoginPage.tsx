import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { api, ApiError } from '../../api'
import { useAuth } from '../../context/AuthContext'
import type { User } from '../../types'
import ErrorMessage from '../../components/ErrorMessage'

type LoginResponse = {
  token: string
  user: User
  firstLogin: boolean // AUTH-04: true the very first time this account logs in
}

export default function LoginPage() {
  const { user, saveLogin } = useAuth()

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [needsVerification, setNeedsVerification] = useState(false) // AUTH-11: show "Resend" button, should the button be visible
  const [resendMessage, setResendMessage] = useState<string | null>(null) // green success text or null for none
  const [resending, setResending] = useState(false) // true while waiting for server so that the button is disabled
  const [firstLogin, setFirstLogin] = useState(false) // AUTH-04: from the login answer
  
  // AUTH-07: a section's intro page sends the address the visitor wanted (state.from), e.g. /scholarships/3.
  // Only an address inside Brucoš+ is used: it must start with one "/" ("//evil.com" would leave the site).
  // Without one (the navbar's Log in, a bookmark), we go to the home page as before.
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const backTo = from && from.startsWith('/') && !from.startsWith('//') ? from : '/'

  // Logged in (just now, or already before): go back to where the visitor was going.
  // AUTH-04: after the very first login, a student without a picture is asked for one first;
  // the welcome page gets backTo too, so Continue / Skip goes there afterwards.
  if (user) {
    if (firstLogin && !user.avatarUrl) return <Navigate to="/welcome/photo" state={{ from: backTo }} replace />
    return <Navigate to={backTo} replace />
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNeedsVerification(false)
    setResendMessage(null)
    setSubmitting(true)
    try {
      const data = await api.post<LoginResponse>('/auth/login', form)
      setFirstLogin(data.firstLogin) // before saveLogin: the redirect above reads it
      saveLogin(data.token, data.user) // saves token in localStorage, navbar reads from localStorage and displays name of user
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')

      // AUTH-05: 403 means "Please verify your email first" → offer a new link
      if (err instanceof ApiError && err.status === 403) {
        setNeedsVerification(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  // AUTH-11: send a new verification link to the email typed in the form
  async function handleResend() {
    setResending(true)
    try {
      const data = await api.post<{ message: string }>('/auth/resend-verification', { email: form.email })
      setError(null)
      setNeedsVerification(false)
      setResendMessage(data.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send a new link')
    } finally {
      setResending(false)
    }
  }


    return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card">
            <div className="card-body p-4">
              <h1 className="h3 mb-4">Log in</h1>

              <ErrorMessage message={error} />

                {needsVerification && (
                <button
                  type="button"
                  className="btn btn-outline-primary w-100 mb-3"
                  onClick={handleResend}
                  disabled={resending}
                >
                  {resending ? 'Sending…' : 'Resend verification link'}
                </button>
              )}

              {resendMessage && <div className="alert alert-success my-3">{resendMessage}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />
                  <div className="text-end mt-1">
                    <Link to="/forgot-password" className="small">Forgot password?</Link>
                  </div>
                </div>

                <div className="form-check mb-4">
                  <input
                    id="showPassword"
                    type="checkbox"
                    className="form-check-input"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                  />
                  <label htmlFor="showPassword" className="form-check-label">
                    Show password
                  </label>
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? 'Logging in…' : 'Log in'}
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                No account yet? <Link to="/register">Register</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}