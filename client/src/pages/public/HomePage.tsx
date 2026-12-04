import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api'

export default function HomePage() {
  // Phase 0 check: shows whether the frontend can reach the backend and database.
  const [status, setStatus] = useState<'checking' | 'ok' | 'no-db' | 'down'>('checking')

  useEffect(() => {
    api
      .get<{ server: string; database: string }>('/health')
      .then((data) => setStatus(data.database === 'ok' ? 'ok' : 'no-db'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold">Brucos+</h1>
        <p className="lead">Dormitories, student life, scholarships and peer tutoring — everything a student in Sarajevo needs, in one place.</p>
        <Link to="/register" className="btn btn-primary btn-lg me-2">Get started</Link>
        <Link to="/login" className="btn btn-outline-primary btn-lg">Log in</Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-6">
          {status === 'checking' && <div className="alert alert-secondary">Checking server…</div>}
          {status === 'ok' && <div className="alert alert-success">Server and database are connected.</div>}
          {status === 'no-db' && <div className="alert alert-warning">Server is running, but it can't reach the database. Check DATABASE_URL in server/.env.</div>}
          {status === 'down' && <div className="alert alert-danger">Can't reach the server. Is <code>npm run dev</code> running in the server folder?</div>}
        </div>
      </div>
    </div>
  )
}
