import { useEffect, useState } from 'react'
import { api } from '../api'
import type { University } from '../types'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'

// AUTH-08: the user only stores studyProgramId. Find the program, its faculty and its
// university in the tree from GET /api/universities.
function findStudyPlace(universities: University[], programId: number) {
  for (const university of universities) {
    for (const faculty of university.faculties) {
      const program = faculty.programs.find((p) => p.id === programId)
      if (program) {
        return { university, faculty, program }
      }
    }
  }
  return null
}

// AUTH-08: my profile details
export default function ProfilePage() {
  const { user } = useAuth()
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (!user || loading) return <Loading />

  const studyPlace = findStudyPlace(universities, user.studyProgramId) // plain function, not a hook
  

  return (
    <div className="container py-4">
      <PageHeader title="My profile" subtitle="Your Brucoš+ account" />
      <ErrorMessage message={error} />

      <div className="row">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-body p-4">
              <h2 className="h4 fw-bold mb-4">
                {user.firstName} {user.lastName}
                {user.role === 'ADMIN' && <span className="badge badge-accent ms-2">Admin</span>}
              </h2>

              <dl className="row mb-0">
                <dt className="col-sm-4">Email</dt>
                <dd className="col-sm-8 text-break">{user.email}</dd>

                <dt className="col-sm-4">Place of birth</dt>
                <dd className="col-sm-8">
                  {user.placeOfBirth ?? <span className="text-body-secondary">Not set</span>}
                </dd>

                <dt className="col-sm-4">University</dt>
                <dd className="col-sm-8">{studyPlace?.university.name ?? '—'}</dd>

                <dt className="col-sm-4">Faculty</dt>
                <dd className="col-sm-8">{studyPlace?.faculty.name ?? '—'}</dd>

                <dt className="col-sm-4">Study program</dt>
                <dd className="col-sm-8 mb-0">{studyPlace?.program.name ?? '—'}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}