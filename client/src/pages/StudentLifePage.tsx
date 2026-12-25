import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api'
import { GUIDE_CATEGORIES, type StudentGuide } from '../types'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'
import Tilt from '../components/Tilt'
import { useOpenTabInView } from '../hooks/useOpenTabInView'

// LIFE-01: Student life, guides grouped into category tabs
export default function StudentLifePage() {
    const [guides, setGuides] = useState<StudentGuide[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    // Which tab is selected. Starts with the first category (Transport).
    const [searchParams, setSearchParams] = useSearchParams()
    const tab = searchParams.get('tab')
    const activeCategory = tab && GUIDE_CATEGORIES.includes(tab) ? tab : GUIDE_CATEGORIES[0]
    const tabPill = useOpenTabInView(activeCategory)

    //function to change the selected tab and update the URL query parameter
    function selectCategory(category: string) {
    setSearchParams({ tab: category }, { replace: true })
    }
    useEffect(() => {
            api
            .get<StudentGuide[]>('/guides')//call the endpoint that returns all guides, the type of the response is StudentGuide[]
            .then((data) => setGuides(data))
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false))}, [])

    // Only the guides of the selected tab
    const visibleGuides = guides.filter((guide) => guide.category === activeCategory)

    return (
    <div className="container py-5">
      <PageHeader title="Student life" subtitle="Practical guides for everyday student life in Sarajevo." />

      {/* One glass pill, like on Appointments. On phones it can be swiped sideways */}
      <div className="glass tab-switch tab-switch-lg mb-4" role="group" aria-label="Guide category" ref={tabPill}>
        {GUIDE_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={category === activeCategory ? 'tab-switch-btn active' : 'tab-switch-btn'}
            aria-pressed={category === activeCategory}
            onClick={() => selectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && (
        <>
          {/* The cards of the selected category */}
          {visibleGuides.length === 0 && <EmptyState text="No guides in this category yet." />}

          <div className="row g-4">
            {visibleGuides.map((guide) => (
              <div className="col-12 col-sm-6 col-lg-4" key={guide.id}>
                <Tilt className="card h-100">
                  <img src={guide.imageUrl} className="card-img-top guide-logo" alt={guide.title} />
                  <div className="card-body d-flex flex-column">
                    <h2 className="h5 card-title">{guide.title}</h2>
                    <p className="card-text text-body-secondary flex-grow-1">{guide.summary}</p>
                    <Link to={`/student-life/${guide.id}`} className="stretched-link">
                      Read guide →
                    </Link>
                  </div>
                </Tilt>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
