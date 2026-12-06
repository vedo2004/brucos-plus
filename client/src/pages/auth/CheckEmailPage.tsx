import { Link, useLocation } from 'react-router'

// handles the case where user may open /check-email directly in url, which would result in null LocationState (no registration done)
type LocationState = {
  email?: string
} | null

export default function CheckEmailPage() {
  const location = useLocation() // gives information about current page incluing the state that was passed with navigate()
  const state = location.state as LocationState
  const email = state?.email

  return (
    <div className="container py-5 text-center">
      <h1 className="h3">Check your inbox</h1>
      <p className="lead">
        We sent a verification link to {email ? <strong>{email}</strong> : 'your email address'}.
      </p>
      <p className="text-muted">Click the link in the email to activate your account, then log in.</p>
      <Link to="/login" className="btn btn-outline-primary">Go to log in</Link>
    </div>
  )
}