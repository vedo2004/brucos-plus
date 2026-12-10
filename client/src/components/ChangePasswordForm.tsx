import { useState, type ChangeEvent, type FormEvent } from 'react'
import { api } from '../api'
import ErrorMessage from './ErrorMessage'

type MessageResponse = {
  message: string
}

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' }

// AUTH-09: change password (current, new, confirm). Shown on the profile page.
export default function ChangePasswordForm() {
  const [form, setForm] = useState(emptyForm)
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
    setMessage(null)

    // Checked only here, like register and reset: the server gets just the new password
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    try {
      const data = await api.put<MessageResponse>('/users/me/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      setMessage(data.message)
      setForm(emptyForm) // don't leave passwords in the fields
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card">
      <div className="card-body p-4">
        <h2 className="h4 fw-bold mb-4">Change password</h2>
        <ErrorMessage message={error} />
        {message && <div className="alert alert-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="currentPassword" className="form-label">Current password</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              value={form.currentPassword}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label htmlFor="newPassword" className="form-label">New password</label>
              <input
                id="newPassword"
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                value={form.newPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <div className="col-sm-6">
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
            <div className="col-12 form-text mt-1">At least 8 characters, including a letter and a digit.</div>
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
              Show passwords
            </label>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </div>
    </div>
  )
}