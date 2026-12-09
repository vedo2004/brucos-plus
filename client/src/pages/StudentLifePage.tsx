import {useEffect, useState} from 'react'
import  {api}  from '../api'
import type {StudentGuide} from '../types'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'

// LIFE-01: Student life, guides grouped into category tabs

export default function StudentLifePage() {
    const [guides, setGuides] = useState<StudentGuide[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
            api
            .get<StudentGuide[]>('/guides')//call the endpoint that returns all guides, the type of the response is StudentGuide[]
            .then((data) => setGuides(data))
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false))}, [])

    return(
      <div className="container py-5">
      <PageHeader title="Student life" subtitle="Practical guides for everyday student life in Sarajevo." />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {/* Temporary: a plain list, to check that loading works */}
      <ul>
        {guides.map((guide) => (
          <li key={guide.id}>
            {guide.category}: {guide.title}
          </li>
        ))}
      </ul>
    </div>
  )
}