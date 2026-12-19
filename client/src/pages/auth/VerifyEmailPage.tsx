import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api'
import ErrorMessage from '../../components/ErrorMessage'
import Loading from '../../components/Loading'
import CenteredCard from '../../components/CenteredCard'
import StatusIcon from '../../components/StatusIcon'

type Status = 'verifying' | 'verified' | 'failed'

// AUTH-10: the link in the email opens /verify-email?token=..., this page sends the token to the server
export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') // null if the link has no ?token=

  const [status, setStatus] = useState<Status>('verifying')
  const [error, setError] = useState<string | null>(null)
  const alreadySent = useRef(false)

  useEffect(() => {
    // In development, StrictMode runs effects twice. The token works only once, so send it once.
    if (!token || alreadySent.current) return
    alreadySent.current = true

    api
      .post('/auth/verify-email', { token })
      .then(() => setStatus('verified'))
      .catch((err: Error) => {
        setError(err.message)
        setStatus('failed')
      })
  }, [token])

  if (token && status === 'verifying') return <Loading />

// UI-03: verified → a tick and Log in
if (status === 'verified') {
  return (
    <CenteredCard
      title="Your email is verified"
      icon={<StatusIcon name="check" />}
      subtitle="Your Brucoš+ account is ready. You can log in now."
    >
      <Link to="/login" className="btn btn-primary w-100">
        Log in
      </Link>
    </CenteredCard>
  )
}

// UI-03: no token, or the server refused it → an exclamation mark and the reason
  return (
    <CenteredCard
      title="We couldn't verify your email"
      icon={<StatusIcon name="alert" />}
      footer="Log in with your email and password: if your account still needs verifying, you can ask for a new link there."
    >
      <ErrorMessage message={token ? error : 'This link has no token. Open the link from your email again.'} />
      <Link to="/login" className="btn btn-outline-primary w-100">
        Go to log in
      </Link>
    </CenteredCard>
  )
}