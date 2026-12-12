import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { SESSION_LENGTHS, type PostInput, type University } from '../types'
import Loading from './Loading'
import ErrorMessage from './ErrorMessage'

type Props = {
  initial?: PostInput // Edit (INS-02) passes the post's current values; New leaves it out
  submitLabel: string // button text, e.g. "Publish post" or "Save changes"
  onSubmit: (input: PostInput) => Promise<void> // the page decides where the data goes
}

// Inputs always give text, so the form keeps every field as a string and converts on submit
type PostFormState = {
  title: string
  course: string
  description: string
  experience: string
  skills: string
  sessionLength: string
  pricePerSession: string
  studyProgramId: string
}

// Starting values: the post's values when editing; otherwise empty, 60 minutes and your own program
function toFormState(initial: PostInput | undefined, ownProgramId: number | undefined): PostFormState {
  const price = initial?.pricePerSession
  return {
    title: initial?.title ?? '',
    course: initial?.course ?? '',
    description: initial?.description ?? '',
    experience: initial?.experience ?? '',
    skills: initial?.skills ?? '',
    sessionLength: String(initial?.sessionLength ?? 60),
    pricePerSession: price === undefined || price === null ? '' : String(price),
    studyProgramId: String(initial?.studyProgramId ?? ownProgramId ?? ''),
  }
}

export default function PostForm({ initial, submitLabel, onSubmit }: Props) {
  const { user } = useAuth()

  const [universities, setUniversities] = useState<University[]>([])
  const [loadingUniversities, setLoadingUniversities] = useState(true)
  const [form, setForm] = useState<PostFormState>(() => toFormState(initial, user?.studyProgramId))
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // The study program dropdown needs every university → faculty → program (same list as on Register)
  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadingUniversities(false))
  }, [])

  // One handler for every field: the input's name says which field to update
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      // Convert the text fields to what the server expects (PostInput)
      await onSubmit({
        title: form.title,
        course: form.course,
        description: form.description,
        experience: form.experience,
        skills: form.skills,
        sessionLength: Number(form.sessionLength),
        pricePerSession: form.pricePerSession.trim() === '' ? null : Number(form.pricePerSession),
        studyProgramId: Number(form.studyProgramId),
      })
    } catch (err) {
      // The server's 400 message ("Lecture title is required", …) shows above the form
      setError(err instanceof Error ? err.message : 'Saving the post failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingUniversities) return <Loading />

  return (
    <form onSubmit={handleSubmit}>
      <ErrorMessage message={error} />

      <div className="mb-3">
        <label htmlFor="title" className="form-label">Lecture title</label>
        <input
          id="title"
          name="title"
          className="form-control"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Programming 1 exam prep"
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="course" className="form-label">Course or topic</label>
        <input
          id="course"
          name="course"
          className="form-control"
          value={form.course}
          onChange={handleChange}
          placeholder="e.g. Programming 1"
          required
        />
      </div>

      {/* Study program, grouped by university and faculty */}
      <div className="mb-3">
        <label htmlFor="studyProgramId" className="form-label">Study program</label>
        <select
          id="studyProgramId"
          name="studyProgramId"
          className="form-select"
          value={form.studyProgramId}
          onChange={handleChange}
          required
        >
          <option value="">Choose a study program</option>
          {universities.flatMap((university) =>
            university.faculties.map((faculty) => (
              <optgroup key={faculty.id} label={`${university.name} – ${faculty.name}`}>
                {faculty.programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.name}
                  </option>
                ))}
              </optgroup>
            )),
          )}
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="description" className="form-label">Description</label>
        <textarea
          id="description"
          name="description"
          className="form-control"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="What will you cover in a session?"
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="experience" className="form-label">Experience</label>
        <textarea
          id="experience"
          name="experience"
          className="form-control"
          rows={3}
          value={form.experience}
          onChange={handleChange}
          placeholder="e.g. Passed the course with a 10, tutored first-years last semester"
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="skills" className="form-label">Skills</label>
        <input
          id="skills"
          name="skills"
          className="form-control"
          value={form.skills}
          onChange={handleChange}
          placeholder="e.g. C++, pointers, debugging"
          required
        />
      </div>

      <div className="row">
        <div className="col-sm-6 mb-3">
          <label htmlFor="sessionLength" className="form-label">Session length</label>
          <select
            id="sessionLength"
            name="sessionLength"
            className="form-select"
            value={form.sessionLength}
            onChange={handleChange}
            required
          >
            {SESSION_LENGTHS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </div>

        <div className="col-sm-6 mb-3">
          <label htmlFor="pricePerSession" className="form-label">Price per session (KM)</label>
          <input
            id="pricePerSession"
            name="pricePerSession"
            type="number"
            min={0}
            max={1000}
            step={1}
            className="form-control"
            value={form.pricePerSession}
            onChange={handleChange}
            placeholder="Free"
          />
          <div className="form-text">Leave empty for a free session.</div>
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
