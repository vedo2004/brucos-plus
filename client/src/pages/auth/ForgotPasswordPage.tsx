import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { api } from '../../api'
import ErrorMessage from '../../components/ErrorMessage'

type MessageResponse = {
  message: string
}

// AUTH-12: the student types their email and gets a link to choose a new password
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const data = await api.post<MessageResponse>('/auth/forgot-password', { email })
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
              <h1 className="h3 mb-3">Forgot password?</h1>

              {message ? (
                <>
                  <div className="alert alert-success">{message}</div>
                  <p className="text-body-secondary mb-0">
                    The link works for 1 hour. If you don't see the email, check your Spam folder.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-body-secondary">
                    Enter your university email and we'll send you a link to choose a new password.
                  </p>

                  <ErrorMessage message={error} />

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">Email</label>
                      <input
                        id="email"
                        type="email"
                        className="form-control"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                      {submitting ? 'Sending…' : 'Send reset link'}
                    </button>
                  </form>
                </>
              )}

              <p className="text-center mt-3 mb-0">
                <Link to="/login">Back to log in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}