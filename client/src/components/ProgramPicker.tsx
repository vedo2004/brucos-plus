import { useEffect, useState } from 'react'
import { api } from '../api'
import type { University } from '../types'
import ErrorMessage from './ErrorMessage'
import Loading from './Loading'

type Props = {
  selected: number[] // ids of the chosen study programs
  onChange: (ids: number[]) => void
}

// ADM-05: choose several study programs. One foldable box per university, with a checkbox per
// program and one button for the whole university. The form keeps the chosen ids.
export default function ProgramPicker({ selected, onChange }: Props) {
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function toggle(id: number) {
    onChange(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id])
  }

  if (loading) return <Loading />

  return (
    <>
      <ErrorMessage message={error} />
      {universities.map((university) => {
        const ids = university.faculties.flatMap((faculty) => faculty.programs.map((program) => program.id))
        const chosen = ids.filter((id) => selected.includes(id)).length
        const others = selected.filter((id) => !ids.includes(id)) // chosen at the other universities

        return (
          <details key={university.id} className="border rounded p-3 mb-2">
            <summary>
              {university.name}{' '}
              <span className="text-body-secondary small">
                ({chosen} of {ids.length})
              </span>
            </summary>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm mt-3"
              onClick={() => onChange(chosen === ids.length ? others : [...others, ...ids])}
            >
              {chosen === ids.length ? 'Clear all' : 'Choose all'}
            </button>

            {university.faculties.map((faculty) => (
              <fieldset key={faculty.id} className="mt-3">
                <legend className="eyebrow mb-2">{faculty.name}</legend>
                {faculty.programs.map((program) => (
                  <div className="form-check" key={program.id}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id={`program-${program.id}`}
                      checked={selected.includes(program.id)}
                      onChange={() => toggle(program.id)}
                    />
                    <label className="form-check-label" htmlFor={`program-${program.id}`}>
                      {program.name}
                    </label>
                  </div>
                ))}
              </fieldset>
            ))}
          </details>
        )
      })}
    </>
  )
}