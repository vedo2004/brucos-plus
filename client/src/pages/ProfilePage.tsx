import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api'
import type { InstructorRating, University, User } from '../types'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import ChangePasswordForm from '../components/ChangePasswordForm'
import AvatarUpload from '../components/AvatarUpload'
import StarRating from '../components/StarRating'
import Dropdown from '../components/Dropdown'
import DeleteAccount from '../components/DeleteAccount'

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

// What the edit form holds. Inputs and selects give text, so ids are strings here too.
type ProfileForm = {
  firstName: string
  lastName: string
  placeOfBirth: string
  facultyId: string
  studyProgramId: string
}

// AUTH-08: my profile details + Edit profile
export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // INS-11: undefined = not loaded yet, null = nobody has rated you
  const [myRating, setMyRating] = useState<InstructorRating | null | undefined>(undefined)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<ProfileForm | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // AUTH-08 / AUTH-09: which tab is open, kept in the URL (?tab=password) like Student life
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') === 'password' ? 'password' : 'profile'

  function selectTab(tab: 'profile' | 'password') {
    setSearchParams(tab === 'profile' ? {} : { tab }, { replace: true })
  }

  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // INS-11: your own average as an instructor
  useEffect(() => {
    api
      .get<{ rating: InstructorRating | null }>('/instructors/me/rating')
      .then((data) => setMyRating(data.rating))
      .catch((err: Error) => setError(err.message))
  }, [])

  if (!user || loading) return <Loading />

  const studyPlace = findStudyPlace(universities, user.studyProgramId)

  // Only faculties of the student's own university (AUTH-02: the email decides the university)
  const faculties = studyPlace?.university.faculties ?? []
  const selectedFaculty = faculties.find((f) => f.id === Number(form?.facultyId))
  const programs = selectedFaculty?.programs ?? []

  // Fill the form with the current data and switch to edit mode
  function startEditing() {
    if (!user || !studyPlace) return
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      placeOfBirth: user.placeOfBirth ?? '',
      facultyId: String(studyPlace.faculty.id),
      studyProgramId: String(user.studyProgramId),
    })
    setSaveError(null)
    setSaved(false)
    setEditing(true)
  }

  // Changes one field. The dropdowns call it directly, the text fields through handleChange.
  function setField(name: keyof ProfileForm, value: string) {
    setForm((previous) => {
      if (!previous) return previous
      const next = { ...previous, [name]: value }
      if (name === 'facultyId') {
        next.studyProgramId = '' // a new faculty has other programs
      }
      return next
    })
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setField(event.target.name as keyof ProfileForm, event.target.value)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    setSaveError(null)
    setSaving(true)
    try {
      const data = await api.put<{ user: User }>('/users/me', {
        firstName: form.firstName,
        lastName: form.lastName,
        placeOfBirth: form.placeOfBirth,
        studyProgramId: Number(form.studyProgramId),
      })
      updateUser(data.user)
      setEditing(false)
      setSaved(true)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Saving failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <PageHeader title="My profile" subtitle="Your Brucoš+ account" />
          <ErrorMessage message={error} />

          <div className="glass tab-switch tab-switch-sm mb-4" role="group" aria-label="My profile">
            <button
              type="button"
              className={activeTab === 'profile' ? 'tab-switch-btn active' : 'tab-switch-btn'}
              aria-pressed={activeTab === 'profile'}
              onClick={() => selectTab('profile')}
            >
              Profile
            </button>
            <button
              type="button"
              className={activeTab === 'password' ? 'tab-switch-btn active' : 'tab-switch-btn'}
              aria-pressed={activeTab === 'password'}
              onClick={() => selectTab('password')}
            >
              Change password
            </button>
          </div>

          {activeTab === 'password' && <ChangePasswordForm />}

          {activeTab === 'profile' && (
            <>
              {saved && <div className="alert alert-success">Your profile has been saved.</div>}

              <div className="card">
                <div className="card-body p-4">
                  {/* AUTH-04 / AUTH-08: the picture is saved at once, so it sits outside the form */}
                  <div className="mb-4">
                    <AvatarUpload />
                  </div>
                  {editing && form ? (
                    <form onSubmit={handleSubmit}>
                      <h2 className="h4 fw-bold mb-4">Edit profile</h2>
                      <ErrorMessage message={saveError} />

                      <div className="row g-3 mb-3">
                        <div className="col-sm-6">
                          <label htmlFor="firstName" className="form-label">First name</label>
                          <input id="firstName" name="firstName" className="form-control"
                            value={form.firstName} onChange={handleChange} required />
                        </div>
                        <div className="col-sm-6">
                          <label htmlFor="lastName" className="form-label">Last name</label>
                          <input id="lastName" name="lastName" className="form-control"
                            value={form.lastName} onChange={handleChange} required />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="placeOfBirth" className="form-label">
                          Place of birth <span className="text-body-secondary">(optional)</span>
                        </label>
                        <input id="placeOfBirth" name="placeOfBirth" className="form-control"
                          value={form.placeOfBirth} onChange={handleChange} />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email</label>
                        <input id="email" className="form-control" value={user.email} disabled />
                        <div className="form-text">Your email can't be changed.</div>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="university" className="form-label">University</label>
                        <input id="university" className="form-control" value={studyPlace?.university.name ?? ''} disabled />
                        <div className="form-text">Set by your email address.</div>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="facultyId" className="form-label">Faculty</label>
                        <Dropdown id="facultyId" label="Faculty" placeholder="Choose your faculty"
                          value={form.facultyId} onChange={(value) => setField('facultyId', value)} required
                          options={faculties.map((faculty) => ({ value: String(faculty.id), label: faculty.name }))} />
                      </div>

                      <div className="mb-4">
                        <label htmlFor="studyProgramId" className="form-label">Study program</label>
                        <Dropdown id="studyProgramId" label="Study program" placeholder="Choose your study program"
                          value={form.studyProgramId} onChange={(value) => setField('studyProgramId', value)}
                          disabled={!selectedFaculty} required
                          options={programs.map((program) => ({ value: String(program.id), label: program.name }))} />
                      </div>

                      <div className="d-flex flex-wrap gap-2">
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                          {saving ? 'Saving…' : 'Save changes'}
                        </button>
                        <button type="button" className="btn btn-outline-primary"
                          onClick={() => setEditing(false)} disabled={saving}>
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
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
                        <dd className="col-sm-8">{studyPlace?.program.name ?? '—'}</dd>

                        <dt className="col-sm-4">Your rating as tutor</dt>
                        <dd className="col-sm-8 mb-0">
                          {myRating === undefined ? '—' : <StarRating rating={myRating} />}
                        </dd>
                      </dl>
                      <div className="d-flex flex-wrap gap-2 mt-4">
                        {studyPlace && (
                          <button type="button" className="btn btn-primary" onClick={startEditing}>
                            Edit profile
                          </button>
                        )}
                        {/* AUTH-14: not for admins (the server refuses them too) */}
                        {user.role !== 'ADMIN' && <DeleteAccount />}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
