import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { SESSION_LENGTHS, type AvailabilitySlot, type PostInput } from '../types'
import ErrorMessage from './ErrorMessage'
import StudyProgramSelect from './StudyProgramSelect'
import AvailabilityEditor from './AvailabilityEditor'
import Dropdown from './Dropdown'
import { findSlotProblems, newSlot } from '../utils/availability'

// INS-18: the longest place or link. Must match MAX_PLACE_LENGTH on the server.
const MAX_PLACE_LENGTH = 300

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
  place: string // INS-18: where to meet, or the meeting link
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
    place: initial?.place ?? '',
  }
}

export default function PostForm({ initial, submitLabel, onSubmit }: Props) {
  const { user } = useAuth()

  const [form, setForm] = useState<PostFormState>(() => toFormState(initial, user?.studyProgramId))

  // INS-01: the slots and the checkbox live in their own state, because they aren't plain text
  // fields like the rest of the form. Edit starts with the post's slots, New with one Monday row.
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(
    () => initial?.availability ?? [newSlot([], initial?.sessionLength ?? 60)],
  )
  const [contactByEmail, setContactByEmail] = useState(initial?.contactByEmail ?? false)
  const [isOnline, setIsOnline] = useState(initial?.isOnline ?? false) // INS-18
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Changes one field and keeps the rest. The dropdowns call it directly.
  function setField(name: keyof PostFormState, value: string) {
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  // One handler for every text field: the input's name says which field to update
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setField(event.target.name as keyof PostFormState, event.target.value)
  }

  // INS-18: a link is not a place and the other way round, so changing one empties the field
  function changeWhere(value: string) {
    const online = value === 'online'
    if (online === isOnline) return // the same option again: keep the text
    setIsOnline(online)
    setField('place', '')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    // INS-01: don't send while a slot row shows a red message; the server would only refuse it
    if (findSlotProblems(availability, Number(form.sessionLength)).some(Boolean)) {
      setError('Please fix the time slots marked in red first.')
      return
    }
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
        availability,
        contactByEmail,
        isOnline,
        place: form.place,
      })
    } catch (err) {
      // The server's 400 message ("Lecture title is required", …) shows above the form
      setError(err instanceof Error ? err.message : 'Saving the offer failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <ErrorMessage message={error} />

      <div className="mb-3">
        <label htmlFor="title" className="form-label">Lesson title</label>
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
        <StudyProgramSelect
          id="studyProgramId"
          value={form.studyProgramId}
          onChange={(value) => setField('studyProgramId', value)}
          emptyLabel="Choose a study program"
          required
        />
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
          placeholder="What will you cover in a lesson?"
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
          <label htmlFor="sessionLength" className="form-label">Lesson length</label>
          <Dropdown
            id="sessionLength"
            label="Lesson length"
            value={form.sessionLength}
            onChange={(value) => setField('sessionLength', value)}
            options={SESSION_LENGTHS.map((minutes) => ({ value: String(minutes), label: `${minutes} minutes` }))}
          />
        </div>

        <div className="col-sm-6 mb-3">
          <label htmlFor="pricePerSession" className="form-label">Price per lesson (KM)</label>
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
          <div className="form-text">Leave empty for a free lesson.</div>
        </div>
      </div>

      {/* INS-18: online or in person, and the meeting link or the place */}
      <div className="row">
        <div className="col-sm-6 mb-3">
          <label htmlFor="where" className="form-label">Where</label>
          <Dropdown
            id="where"
            label="Where"
            value={isOnline ? 'online' : 'in-person'}
            onChange={changeWhere}
            options={[
              { value: 'in-person', label: 'In person' },
              { value: 'online', label: 'Online' },
            ]}
          />
        </div>

        <div className="col-sm-6 mb-3">
          <label htmlFor="place" className="form-label">{isOnline ? 'Meeting link' : 'Place'}</label>
          <input
            id="place"
            name="place"
            type={isOnline ? 'url' : 'text'}
            className="form-control"
            value={form.place}
            onChange={handleChange}
            placeholder={isOnline ? 'https://meet.google.com/…' : 'e.g. UNSA campus, main entrance'}
            maxLength={MAX_PLACE_LENGTH}
            required
          />
          <div className="form-text">
            {isOnline
              ? 'Students get the link when you approve their lesson.'
              : 'Every student can see it, so choose a public place, not your home.'}
          </div>
        </div>
      </div>

      {/* INS-01: weekly availability. Below session length, because the rows check against it. */}
      <fieldset className="mb-3">
        <legend className="form-label fs-6 mb-2">Weekly availability</legend>
        <AvailabilityEditor
          slots={availability}
          sessionLength={Number(form.sessionLength)}
          onChange={setAvailability}
        />
      </fieldset>

      <div className="form-check mb-4">
        <input
          id="contactByEmail"
          type="checkbox"
          className="form-check-input"
          checked={contactByEmail}
          onChange={(event) => setContactByEmail(event.target.checked)}
        />
        <label htmlFor="contactByEmail" className="form-check-label">
          Also open to other times by email
        </label>
        <div className="form-text">Students will see an "Email" link on your offer for times outside your slots.</div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
