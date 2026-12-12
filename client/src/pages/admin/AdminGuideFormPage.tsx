import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../api'
import { GUIDE_CATEGORIES, type StudentGuide } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'

// ADM-04: the fields an admin fills in (everything of a guide except id and createdAt)
type GuideForm = {
  title: string
  category: string
  summary: string
  content: string
  officialUrl: string
  imageUrl: string
}

const emptyForm: GuideForm = {
  title: '',
  category: '',
  summary: '',
  content: '',
  officialUrl: '',
  imageUrl: '',
}

// ADM-04: one form for both "New guide" (/admin/guides/new) and "Edit guide" (/admin/guides/7/edit).
// Shown inside AdminLayout, which has the container and the page header.
export default function AdminGuideFormPage() {
  const { id } = useParams() // only the edit route has :id
  const isEdit = id !== undefined
  const navigate = useNavigate()

  const [form, setForm] = useState<GuideForm>(emptyForm)
  const [loading, setLoading] = useState(isEdit) // only editing has to load the guide first
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Edit: fill the form with the guide as it is now
  useEffect(() => {
    if (!isEdit) return
    api
      .get<StudentGuide>(`/guides/${id}`)
      .then((guide) =>
        setForm({
          title: guide.title,
          category: guide.category,
          summary: guide.summary,
          content: guide.content,
          officialUrl: guide.officialUrl,
          imageUrl: guide.imageUrl,
        }),
      )
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      // Same fields for both; the server checks them again (NFR-02)
      const saved = isEdit
        ? await api.put<StudentGuide>(`/guides/${id}`, form)
        : await api.post<StudentGuide>('/guides', form)
      // Back to the list, showing the saved guide's category. replace: the form's history entry is
      // swapped for the list, so the browser's Back button doesn't open the form again.
      navigate(`/admin/guides?category=${encodeURIComponent(saved.category)}`, {
        replace: true,
        state: { savedTitle: saved.title },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading />

  // Edit of a guide that doesn't exist (or can't be loaded): no form, just the reason
  if (loadError) {
    return (
      <>
        <ErrorMessage message={loadError} />
        <Link to="/admin/guides">← Back to guides</Link>
      </>
    )
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <Link to="/admin/guides" className="d-inline-block mb-3">
          ← Back to guides
        </Link>

        <div className="card">
          <div className="card-body p-4">
            <h2 className="h4 mb-4">{isEdit ? 'Edit guide' : 'New guide'}</h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label">Title</label>
                <input id="title" name="title" className="form-control"
                  value={form.title} onChange={handleChange} required />
              </div>

              <div className="mb-3">
                <label htmlFor="category" className="form-label">Category</label>
                <select id="category" name="category" className="form-select"
                  value={form.category} onChange={handleChange} required>
                  <option value="">Choose a category</option>
                  {GUIDE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="summary" className="form-label">Summary</label>
                <input id="summary" name="summary" className="form-control"
                  value={form.summary} onChange={handleChange} required />
                <div className="form-text">One line, shown on the card in Student life.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="content" className="form-label">Content</label>
                <textarea id="content" name="content" className="form-control" rows={14}
                  value={form.content} onChange={handleChange} required
                  placeholder={'What it is\nA short description.\n\nDocuments you need\n- First document\n- Second document'} />
                <div className="form-text">
                  Separate sections with an empty line. The first line of a section is its heading.
                  Lines starting with "- " become a list.
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="officialUrl" className="form-label">Official link</label>
                <input id="officialUrl" name="officialUrl" type="url" className="form-control"
                  placeholder="https://" value={form.officialUrl} onChange={handleChange} required />
              </div>

              <div className="mb-4">
                <label htmlFor="imageUrl" className="form-label">Image</label>
                <input id="imageUrl" name="imageUrl" className="form-control"
                  placeholder="/images/guides/gras.png" value={form.imageUrl} onChange={handleChange} required />
                <div className="form-text">
                  A picture in client/public/images/guides/ (e.g. /images/guides/gras.png) or a full https:// address.
                </div>
                {/* Preview, so a wrong path shows up as a broken picture before saving */}
                {form.imageUrl && (
                  <img src={form.imageUrl} className="guide-logo rounded border mt-2 w-100" alt="Image preview" />
                )}
              </div>

              <ErrorMessage message={error} />

              <div className="d-flex flex-wrap gap-2">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create guide'}
                </button>
                <Link to="/admin/guides" className="btn btn-outline-primary">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}