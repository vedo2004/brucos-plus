import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api'
import ErrorMessage from '../../components/ErrorMessage'

type MessageResponse = {
  message: string
}

// AUTH-13: the link in the reset email opens /reset-password?token=..., the student chooses a new password
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') // null if the link has no ?token=

  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    // Checked only here, like on the register page: the server gets just the new password
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    try {
      const data = await api.post<MessageResponse>('/auth/reset-password', { token, password: form.password })
      setMessage(data.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card">
            <div className="card-body p-4">
              <h1 className="h3 mb-3">Choose a new password</h1>

              {!token ? (
                // 1. The link is incomplete
                <>
                  <ErrorMessage message="This link has no token. Open the link from your email again." />
                  <Link to="/forgot-password" className="btn btn-outline-primary w-100">Ask for a new link</Link>
                </>
              ) : message ? (
                // 2. Done: the password is changed
                <>
                  <div className="alert alert-success">{message}</div>
                  <Link to="/login" className="btn btn-primary w-100">Log in</Link>
                </>
              ) : (
                // 3. The form
                <>
                  <ErrorMessage message={error} />

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="password" className="form-label">New password</label>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        className="form-control"
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                      <div className="form-text">At least 8 characters, including a letter and a digit.</div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="confirmPassword" className="form-label">Confirm new password</label>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        className="form-control"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                      />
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
                      {submitting ? 'Saving…' : 'Save new password'}
                    </button>
                  </form>

                  <p className="text-center small mt-3 mb-0">
                    Link expired? <Link to="/forgot-password">Ask for a new one</Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}