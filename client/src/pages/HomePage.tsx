import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { University } from '../types'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'

type HealthResponse = {
  server: string
  database: string
}

type Status = 'checking' | 'ok' | 'no-db' | 'down'

export default function HomePage() {
    const [status, setStatus] = useState<Status>('checking');

    const [universities, setUniversities] = useState<University[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
    api
      .get<HealthResponse>('/health')
      .then((data) => setStatus(data.database === 'ok' ? 'ok' : 'no-db'))
      .catch(() => setStatus('down'))
    }, [])

    useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
    }, [])


    // Display components
    return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold">Brucos+</h1>
        <p className="lead">
          Dormitories, student life, scholarships and peer tutoring — everything a
          student in Sarajevo needs, in one place.
        </p>
        <Link to="/register" className="btn btn-primary btn-lg me-2">
          Get started
        </Link>
        <Link to="/login" className="btn btn-outline-primary btn-lg">
          Log in
        </Link>
      </div>

      <div className="row justify-content-center mb-5">
        <div className="col-md-6">
          {status === 'checking' && <div className="alert alert-secondary">Checking server…</div>}
          {status === 'ok' && <div className="alert alert-success">Server and database are connected.</div>}
          {status === 'no-db' && <div className="alert alert-warning">Server is running, but the database is not reachable.</div>}
          {status === 'down' && <div className="alert alert-danger">Can't reach the server.</div>}
        </div>
      </div>

      <h2 className="h4 text-center mb-4">For students of</h2>
      {loading && <Loading />}
      <ErrorMessage message={error} />
      <div className="row g-3">
        {universities.map((university) => (
          <div className="col-md-6 col-lg-3" key={university.id}>
            <div className="card h-100">
              <div className="card-body">
                <h3 className="h6 card-title">{university.name}</h3>
                <p className="small text-muted mb-0">
                  {university.faculties.length} faculties · @{university.emailDomain}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

