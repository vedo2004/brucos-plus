import { useEffect, useState, type ChangeEvent } from 'react'
import { api } from '../api'
import type { University } from '../types'

// INS-01, INS-04: the study program dropdown, grouped by university and faculty.
// The post form (choose your post's program) and the All posts filter (INS-04) both use it.
// It loads the programs itself, so the pages that use it don't have to.
type Props = {
  id: string // for the <label htmlFor=…> that the page puts above it
  value: string // the chosen program's id as text; '' = the first option
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
  emptyLabel: string // text of the first option (value ''), e.g. "Choose a study program" or "All programs"
  name?: string // the form uses it to know which field changed
  required?: boolean // the form needs a program; the filter doesn't
}

export default function StudyProgramSelect({ id, value, onChange, emptyLabel, name, required }: Props) {
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Every university → faculty → program, once when the dropdown appears
  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <select
        id={id}
        name={name}
        className="form-select"
        value={value}
        onChange={onChange}
        required={required}
        disabled={loading}
      >
        <option value="">{loading ? 'Loading programs…' : emptyLabel}</option>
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
      {error && <div className="form-text text-danger">Couldn't load study programs: {error}</div>}
    </>
  )
}
