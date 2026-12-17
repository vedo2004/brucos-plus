import { useEffect, useState, type ChangeEvent, type ClipboardEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../api'
import type { Dormitory } from '../../types'
import ErrorMessage from '../../components/ErrorMessage'
import Loading from '../../components/Loading'

// ADM-03: the fields an admin fills in (everything of a dormitory except id and createdAt).
// All text, because that's what inputs give us; the server turns price and coordinates into numbers.
type DormForm = {
  name: string
  shortDescription: string
  description: string
  pricePerMonth: string
  address: string
  latitude: string
  longitude: string
  roomTypes: string
  amenities: string
  contact: string
  imageUrl: string
  applicationUrl: string
}

const emptyForm: DormForm = {
  name: '',
  shortDescription: '',
  description: '',
  pricePerMonth: '',
  address: '',
  latitude: '',
  longitude: '',
  roomTypes: '',
  amenities: '',
  contact: '',
  imageUrl: '',
  applicationUrl: '',
}

// ADM-03: one form for both "New dormitory" (/admin/dormitories/new) and "Edit dormitory"
// (/admin/dormitories/7/edit). Shown inside AdminLayout, which has the container and the page header.
export default function AdminDormitoryFormPage() {
  const { id } = useParams() // only the edit route has :id
  const isEdit = id !== undefined
  const navigate = useNavigate()

  const [form, setForm] = useState<DormForm>(emptyForm)
  const [loading, setLoading] = useState(isEdit) // only editing has to load the dorm first
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Edit: fill the form with the dorm as it is now. Numbers become text, because inputs hold text.
  useEffect(() => {
    if (!isEdit) return
    api
      .get<Dormitory>(`/dormitories/${id}`)
      .then((dorm) =>
        setForm({
          name: dorm.name,
          shortDescription: dorm.shortDescription,
          description: dorm.description,
          pricePerMonth: String(dorm.pricePerMonth),
          address: dorm.address,
          latitude: String(dorm.latitude),
          longitude: String(dorm.longitude),
          roomTypes: dorm.roomTypes,
          amenities: dorm.amenities,
          contact: dorm.contact,
          imageUrl: dorm.imageUrl,
          applicationUrl: dorm.applicationUrl,
        }),
      )
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  // Google Maps copies both coordinates at once ("43.85636, 18.41309"). A number input would quietly
  // drop the comma and the space, so a pasted pair is split here: the first number is the latitude,
  // the second the longitude. Anything else (one number) is pasted normally.
  function handleCoordinatesPaste(event: ClipboardEvent<HTMLInputElement>) {
    const parts = event.clipboardData.getData('text').split(',')
    if (parts.length !== 2) return
    event.preventDefault()
    setForm((previous) => ({ ...previous, latitude: parts[0].trim(), longitude: parts[1].trim() }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      // Same fields for both; the server checks them again (NFR-02)
      const saved = isEdit
        ? await api.put<Dormitory>(`/dormitories/${id}`, form)
        : await api.post<Dormitory>('/dormitories', form)
      // Back to the list with "… was saved". replace: the form's history entry is swapped for
      // the list, so the browser's Back button doesn't open the form again.
      navigate('/admin/dormitories', { replace: true, state: { savedName: saved.name } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  // Both coordinates filled in → a link that shows that point in Google Maps (no API needed)
  const mapsUrl =
    form.latitude && form.longitude ? `https://www.google.com/maps?q=${form.latitude},${form.longitude}` : null

      if (loading) return <Loading />

  // Edit of a dorm that doesn't exist (or can't be loaded): no form, just the reason
  if (loadError) {
    return (
      <>
        <ErrorMessage message={loadError} />
        <Link to="/admin/dormitories">← Back to dormitories</Link>
      </>
    )
  }
  
  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <Link to="/admin/dormitories" className="d-inline-block mb-3">
          ← Back to dormitories
        </Link>

        <div className="card">
          <div className="card-body p-4">
            <h2 className="h4 mb-4">{isEdit ? 'Edit dormitory' : 'New dormitory'}</h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Name</label>
                <input id="name" name="name" className="form-control"
                  value={form.name} onChange={handleChange} required />
              </div>

              <div className="mb-3">
                <label htmlFor="shortDescription" className="form-label">Short description</label>
                <input id="shortDescription" name="shortDescription" className="form-control"
                  value={form.shortDescription} onChange={handleChange} required />
                <div className="form-text">One line, shown on the card in Dormitories.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea id="description" name="description" className="form-control" rows={5}
                  value={form.description} onChange={handleChange} required />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label htmlFor="pricePerMonth" className="form-label">Price per month (KM)</label>
                  <input id="pricePerMonth" name="pricePerMonth" type="number" min={0} max={2000} step={1}
                    className="form-control" value={form.pricePerMonth} onChange={handleChange} required />
                  <div className="form-text">The cheapest room, shown as "from … KM / month".</div>
                </div>
                <div className="col-sm-6">
                  <label htmlFor="address" className="form-label">Address</label>
                  <input id="address" name="address" className="form-control"
                    value={form.address} onChange={handleChange} required />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label htmlFor="latitude" className="form-label">Latitude</label>
                  <input id="latitude" name="latitude" type="number" step="any" className="form-control"
                    placeholder="43.8563" value={form.latitude} onChange={handleChange}
                    onPaste={handleCoordinatesPaste} required />
                </div>
                <div className="col-sm-6">
                  <label htmlFor="longitude" className="form-label">Longitude</label>
                  <input id="longitude" name="longitude" type="number" step="any" className="form-control"
                    placeholder="18.4131" value={form.longitude} onChange={handleChange}
                    onPaste={handleCoordinatesPaste} required />
                </div>
              </div>
              <div className="form-text mb-3">
                In Google Maps, right-click the building and click the numbers at the top of the menu to copy
                them, then paste them into either field: both fields are filled.
                {mapsUrl && (
                  <>
                    {' '}
                    <a href={mapsUrl} target="_blank" rel="noreferrer">
                      Check on Google Maps ↗
                    </a>
                  </>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="roomTypes" className="form-label">Room types</label>
                <textarea id="roomTypes" name="roomTypes" className="form-control" rows={3}
                  placeholder={'Double room with private bathroom\nTriple room'}
                  value={form.roomTypes} onChange={handleChange} required />
                <div className="form-text">One per line, shown as a list.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="amenities" className="form-label">Amenities</label>
                <textarea id="amenities" name="amenities" className="form-control" rows={4}
                  placeholder={'Wi-Fi\nShared kitchen\nLaundry room'}
                  value={form.amenities} onChange={handleChange} required />
                <div className="form-text">One per line, shown as a list.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="contact" className="form-label">Contact</label>
                <input id="contact" name="contact" className="form-control"
                  placeholder="email · phone (working hours)" value={form.contact} onChange={handleChange} required />
              </div>

              <div className="mb-3">
                <label htmlFor="applicationUrl" className="form-label">Application link</label>
                <input id="applicationUrl" name="applicationUrl" type="url" className="form-control"
                  placeholder="https://" value={form.applicationUrl} onChange={handleChange} required />
                <div className="form-text">The official page where students apply (opens from the Apply button).</div>
              </div>

              <div className="mb-4">
                <label htmlFor="imageUrl" className="form-label">Photo</label>
                <input id="imageUrl" name="imageUrl" className="form-control"
                  placeholder="/images/dorms/bjelave.jpg" value={form.imageUrl} onChange={handleChange} required />
                <div className="form-text">
                  A photo in client/public/images/dorms/ (e.g. /images/dorms/bjelave.jpg) or a full https:// address.
                </div>
                {/* Preview, so a wrong path shows up as a broken picture before saving */}
                {form.imageUrl && (
                  <img src={form.imageUrl} className="dorm-photo rounded border mt-2 w-100" alt="Photo preview" />
                )}
              </div>

              <ErrorMessage message={error} />

              <div className="d-flex flex-wrap gap-2">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create dormitory'}
                </button>
                <Link to="/admin/dormitories" className="btn btn-outline-primary">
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