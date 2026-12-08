import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api'
import ErrorMessage from '../../components/ErrorMessage'
import Loading from '../../components/Loading'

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

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card">
            <div className="card-body p-4 text-center">
              {status === 'verified' ? (
                <>
                  <h1 className="h3 mb-3">Your email is verified</h1>
                  <p className="text-body-secondary">Your Brucoš+ account is ready. You can log in now.</p>
                  <Link to="/login" className="btn btn-primary">Log in</Link>
                </>
              ) : (
                <>
                  <h1 className="h3 mb-3">We couldn't verify your email</h1>
                  <ErrorMessage message={token ? error : 'This link has no token. Open the link from your email again.'} />
                  <Link to="/login" className="btn btn-outline-primary">Go to log in</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}