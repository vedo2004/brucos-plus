import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../../api'
import type { University } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'

type RegisterForm = {
  email: string
  password: string
  confirmPassword: string // Backend does not see this, only for the user convenience
  firstName: string
  lastName: string
  placeOfBirth: string
  universityId: string
  facultyId: string
  studyProgramId: string
}

// Starting values for the form on page load
const emptyForm: RegisterForm = {
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  placeOfBirth: '',
  universityId: '',
  facultyId: '',
  studyProgramId: '',
}

export default function RegisterPage() {
  const navigate = useNavigate()

  const [universities, setUniversities] = useState<University[]>([])
  const [loadingUniversities, setLoadingUniversities] = useState(true)
    const [showPassword, setShowPassword] = useState(false)

  const [form, setForm] = useState<RegisterForm>(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadingUniversities(false))
  }, [])


// Key idea: Calculate faculty and programs on every render based on existing state (don't use multiple states)
// .find returns the first item for which function returns true (or undefined)
// Number() casts from string since inputs are strings as specified before
const selectedUniversity = universities.find((u) => u.id === Number(form.universityId))
const faculties = selectedUniversity?.faculties ?? [] // if uni is selected, use its faculties, otherwise empty list
const selectedFaculty = faculties.find((f) => f.id === Number(form.facultyId))
const programs = selectedFaculty?.programs ?? []


// One handler for every input
// Every input gets name attribute equal to its field in form. When something changes, event.target is the element that changes.
// 
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    // Destructing (same as props)
    const { name, value } = event.target

    // Key idea: we creste new object each time to trigger React re-render. If we only change old object,
    // there will be no visible changes (no re-rendering)
    setForm((previous) => {
        // use value from name as the key
      const next = { ...previous, [name]: value } // previous is a spread operator (copy fields from previous form)
      if (name === 'universityId') {
        next.facultyId = ''
        next.studyProgramId = ''
      }
      if (name === 'facultyId') {
        next.studyProgramId = ''
      }
      return next
    })
  }

  //
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    // Password check is not on server-side, so it happenes here
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/auth/register', {
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        placeOfBirth: form.placeOfBirth,
        studyProgramId: Number(form.studyProgramId),
      })
      navigate('/check-email', { state: { email: form.email } }) // changes the page and passes data (state travels along so it can be displayed on next page: "We sent a link to ana@etf.unsa.ba".)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

if (loadingUniversities) return <Loading />

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="h3 mb-4">Create your account</h1>

              <ErrorMessage message={error} />

              <form onSubmit={handleSubmit}>

            {/* University dropdown */}
                <div className="mb-3">
                  <label htmlFor="universityId" className="form-label">University</label>
                  <select
                    id="universityId"
                    name="universityId"
                    className="form-select"
                    value={form.universityId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose your university</option>
                    {universities.map((university) => (
                      <option key={university.id} value={university.id}>
                        {university.name}
                      </option>
                    ))}
                  </select>
                </div>
            
            {/* Faculty dropdown */}
            <div className="mb-3">
                  <label htmlFor="facultyId" className="form-label">Faculty</label>
                  <select
                    id="facultyId"
                    name="facultyId"
                    className="form-select"
                    value={form.facultyId}
                    onChange={handleChange}
                    disabled = {!selectedUniversity}
                    required
                  >
                    <option value="">Choose your faculty</option>
                    {faculties.map((faculty) => (
                      <option key={faculty.id} value={faculty.id}>
                        {faculty.name}
                      </option>
                    ))}
                  </select>
                </div>

            {/* Program dropdown */}
            <div className="mb-3">
                  <label htmlFor="studyProgramId" className="form-label">Study program</label>
                  <select
                    id="studyProgramId"
                    name="studyProgramId"
                    className="form-select"
                    value={form.studyProgramId}
                    onChange={handleChange}
                    disabled = {!selectedFaculty}
                    required
                  >
                    <option value="">Choose your study program</option>
                    {programs.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.name}
                      </option>
                    ))}
                  </select>
                </div>


                {/* Text input for email */}
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">University email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={selectedUniversity ? `name@${selectedUniversity.emailDomain}` : ''}
                    required
                  />
                  {selectedUniversity && (
                    <div className="form-text">Must end with @{selectedUniversity.emailDomain}</div>
                  )}
                </div>


                {/* First and last name inputs */}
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

                {/* Place of birth */}
                <div className="mb-3">
                  <label htmlFor="placeOfBirth" className="form-label">Place of birth <span className="text-muted">(optional)</span></label>
                  <input
                    id="placeOfBirth"
                    name="placeOfBirth"
                    className="form-control"
                    value={form.placeOfBirth}
                    onChange={handleChange}
                    placeholder={'Place of birth'}
                  />
                </div>

                {/* Password */}
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={'Password'}
                    minLength={8}
                    required
                  />
                  
                <div className="form-text">At least 8 characters, including a letter and a digit.</div>
                  
                </div>

                {/* Confirm password */}
                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label">Confirm password</label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder={'Confirm password'}
                    required
                  /> 
                </div>

                {/* Show password checkbox */}
                <div className="form-check mb-4">
                <input
                    id="showPassword"
                    type="checkbox"
                    className="form-check-input"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                />
                <label htmlFor="showPassword" className="form-check-label">
                    Show password
                </label>
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? 'Creating account…' : 'Create account'}
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                Already have an account? <Link to="/login">Log in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
