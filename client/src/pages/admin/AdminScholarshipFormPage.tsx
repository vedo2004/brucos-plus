import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../api'
import type { Scholarship, ScholarshipDetail } from '../../types'
import { toDateInput } from '../../utils/dates'
import DeadlineBadge from '../../components/DeadlineBadge'
import ErrorMessage from '../../components/ErrorMessage'
import Loading from '../../components/Loading'
import ProgramPicker from '../../components/ProgramPicker'

// ADM-05: the fields an admin fills in
type ScholarshipForm = {
  name: string
  provider: string
  shortDescription: string
  description: string
  eligibility: string
  amount: string
  deadline: string // a day, "2027-01-15"
  applicationUrl: string
  openToAll: boolean
  programIds: number[]
}

const emptyForm: ScholarshipForm = {
  name: '',
  provider: '',
  shortDescription: '',
  description: '',
  eligibility: '',
  amount: '',
  deadline: '',
  applicationUrl: '',
  openToAll: false,
  programIds: [],
}

// ADM-05: one form for both "New scholarship" (/admin/scholarships/new) and "Edit scholarship"
// (/admin/scholarships/7/edit). Shown inside AdminLayout, like the dormitory form (ADM-03).
export default function AdminScholarshipFormPage() {
  const { id } = useParams() // only the edit route has :id
  const isEdit = id !== undefined
  const navigate = useNavigate()

  const [form, setForm] = useState<ScholarshipForm>(emptyForm)
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Edit: fill the form with the scholarship as it is now
  useEffect(() => {
    if (!isEdit) return
    api
      .get<ScholarshipDetail>(`/scholarships/${id}`)
      .then((scholarship) =>
        setForm({
          name: scholarship.name,
          provider: scholarship.provider,
          shortDescription: scholarship.shortDescription,
          description: scholarship.description,
          eligibility: scholarship.eligibility,
          amount: scholarship.amount,
          deadline: toDateInput(scholarship.deadline),
          applicationUrl: scholarship.applicationUrl,
          openToAll: scholarship.openToAll,
          programIds: scholarship.programs.map((program) => program.id),
        }),
      )
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const saved = isEdit
        ? await api.put<Scholarship>(`/scholarships/${id}`, form)
        : await api.post<Scholarship>('/scholarships', form)
      navigate('/admin/scholarships', { replace: true, state: { savedName: saved.name } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading />

  if (loadError) {
    return (
      <>
        <ErrorMessage message={loadError} />
        <Link to="/admin/scholarships">← Back to scholarships</Link>
      </>
    )
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <Link to="/admin/scholarships" className="d-inline-block mb-3">
          ← Back to scholarships
        </Link>

        <div className="card">
          <div className="card-body p-4">
            <h2 className="h4 mb-4">{isEdit ? 'Edit scholarship' : 'New scholarship'}</h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Name</label>
                <input id="name" name="name" className="form-control"
                  value={form.name} onChange={handleChange} required />
              </div>

              <div className="mb-3">
                <label htmlFor="provider" className="form-label">Provider</label>
                <input id="provider" name="provider" className="form-control"
                  value={form.provider} onChange={handleChange} required />
                <div className="form-text">Who gives the scholarship, e.g. a company, a foundation or a municipality.</div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label htmlFor="amount" className="form-label">Amount</label>
                  <input id="amount" name="amount" className="form-control" placeholder="200 KM/month"
                    value={form.amount} onChange={handleChange} required />
                </div>
                <div className="col-sm-6">
                  <label htmlFor="deadline" className="form-label">Deadline</label>
                  <input id="deadline" name="deadline" type="date" className="form-control"
                    value={form.deadline} onChange={handleChange} required />
                  <div className="form-text">
                    Open until the end of this day.
                    {/* The badge students will see, so a wrong year shows up before saving */}
                    {form.deadline && <DeadlineBadge deadline={`${form.deadline}T23:59:00`} />}
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="shortDescription" className="form-label">Short description</label>
                <input id="shortDescription" name="shortDescription" className="form-control"
                  value={form.shortDescription} onChange={handleChange} required />
                <div className="form-text">One line, shown on the card in Scholarships.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea id="description" name="description" className="form-control" rows={5}
                  value={form.description} onChange={handleChange} required />
              </div>

              <div className="mb-3">
                <label htmlFor="eligibility" className="form-label">Who can apply</label>
                <textarea id="eligibility" name="eligibility" className="form-control" rows={4}
                  placeholder={'Full-time student in BiH\nAverage grade of at least 8.0'}
                  value={form.eligibility} onChange={handleChange} required />
                <div className="form-text">One rule per line, shown as a list.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="applicationUrl" className="form-label">Application link</label>
                <input id="applicationUrl" name="applicationUrl" type="url" className="form-control"
                  placeholder="https://" value={form.applicationUrl} onChange={handleChange} required />
                <div className="form-text">The official page where students apply (opens from the Apply button).</div>
              </div>

              <fieldset className="mb-4">
                <legend className="form-label fs-6">Study programs</legend>
                <div className="form-check form-switch mb-3">
                  <input id="openToAll" type="checkbox" role="switch" className="form-check-input"
                    checked={form.openToAll}
                    onChange={(event) => setForm((previous) => ({ ...previous, openToAll: event.target.checked }))} />
                  <label htmlFor="openToAll" className="form-check-label">Open to all study programs</label>
                </div>
                {!form.openToAll && (
                  <ProgramPicker
                    selected={form.programIds}
                    onChange={(programIds) => setForm((previous) => ({ ...previous, programIds }))}
                  />
                )}
              </fieldset>

              <ErrorMessage message={error} />

              <div className="d-flex flex-wrap gap-2">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create scholarship'}
                </button>
                <Link to="/admin/scholarships" className="btn btn-outline-primary">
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