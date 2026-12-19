import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { api } from '../../api'
import ErrorMessage from '../../components/ErrorMessage'
import CenteredCard from '../../components/CenteredCard'
import StatusIcon from '../../components/StatusIcon'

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

  // The same link back on both screens
  const backToLogin = <Link to="/login">Back to log in</Link>

  // UI-03: sent → the envelope, like after registering. The text is the server's own answer, which is the
  // same whether the account exists or not (AUTH-12).
  if (message) {
    return (
      <CenteredCard title="Check your inbox" icon={<StatusIcon name="mail" />} subtitle={message} footer={backToLogin}>
        <p className="text-center text-body-secondary mb-0">
          The link works for 1 hour. If you don't see the email, check your Spam folder.
        </p>
      </CenteredCard>
    )
  }

  // UI-03: the form
  return (
    <CenteredCard
      title="Forgot password?"
      subtitle="Enter your university email and we'll send you a link to choose a new password."
      footer={backToLogin}
    >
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
    </CenteredCard>
  )
}