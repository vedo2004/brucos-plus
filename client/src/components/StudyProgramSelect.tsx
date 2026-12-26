import { useEffect, useState } from 'react'
import { api } from '../api'
import type { University } from '../types'
import DropdownRow from './DropdownRow'
import DropdownShell from './DropdownShell'

// INS-01, INS-04, UI-10: the study program dropdown. Universities fold open and closed, and a
// search box finds a program by name.
// The post form (choose your post's program) and the All posts filter (INS-04) both use it.
// It loads the programs itself, so the pages that use it don't have to.
type Props = {
  id: string // for the <label htmlFor=…> that the page puts above it
  value: string // the chosen program's id as text; '' = nothing chosen
  onChange: (value: string) => void
  emptyLabel: string // text for '', e.g. "Choose a study program" or "All programs"
  required?: boolean // the form needs a program; the filter doesn't, so it gets an "All programs" row
}

// "University of Sarajevo (UNSA)" → "UNSA"
function shortName(name: string): string {
  return name.match(/\((.+)\)/)?.[1] ?? name
}

export default function StudyProgramSelect({ id, value, onChange, emptyLabel, required }: Props) {
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [openIds, setOpenIds] = useState<number[]>([]) // the universities that are folded open

  // Every university → faculty → program, once when the dropdown appears
  useEffect(() => {
    api
      .get<University[]>('/universities')
      .then((data) => setUniversities(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // The chosen program and its university (Management exists at three, so the field shows both)
  const chosenUniversity = universities.find((university) =>
    university.faculties.some((faculty) => faculty.programs.some((program) => String(program.id) === value)),
  )
  const chosenProgram = chosenUniversity?.faculties
    .flatMap((faculty) => faculty.programs)
    .find((program) => String(program.id) === value)

  // Only the programs that match the search; faculties and universities without one disappear
  const searchText = search.trim().toLowerCase()
  const visible = universities
    .map((university) => ({
      ...university,
      faculties: university.faculties
        .map((faculty) => ({
          ...faculty,
          programs: faculty.programs.filter((program) => program.name.toLowerCase().includes(searchText)),
        }))
        .filter((faculty) => faculty.programs.length > 0),
    }))
    .filter((university) => university.faculties.length > 0)

  // Every time the panel opens: an empty search, and only the chosen program's university open
  function handleOpen() {
    setSearch('')
    setOpenIds(chosenUniversity ? [chosenUniversity.id] : [])
  }

  function toggleUniversity(universityId: number) {
    setOpenIds((previous) =>
      previous.includes(universityId)
        ? previous.filter((other) => other !== universityId)
        : [...previous, universityId],
    )
  }

  return (
    <>
      <DropdownShell
        id={id}
        label="Study program"
        text={loading ? 'Loading programs…' : (chosenProgram?.name ?? emptyLabel)}
        detail={chosenUniversity && shortName(chosenUniversity.name)}
        value={value}
        required={required}
        disabled={loading}
        className="dd-programs"
        onOpen={handleOpen}
      >
        <input
          type="text"
          className="form-control dd-search"
          placeholder="Find a program"
          aria-label="Find a program"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault() // Enter would send the form around it
          }}
        />

        <div className="dd-list">
          {!required && searchText === '' && (
            <DropdownRow text={emptyLabel} selected={value === ''} onClick={() => onChange('')} />
          )}

          {visible.map((university) => {
            const isOpen = searchText !== '' || openIds.includes(university.id)
            const count = university.faculties.reduce((sum, faculty) => sum + faculty.programs.length, 0)

            return (
              <div key={university.id}>
                <button
                  type="button"
                  className="dd-row dd-university"
                  aria-expanded={isOpen}
                  onClick={() => toggleUniversity(university.id)}
                >
                  <span>{university.name}</span>
                  <span className="dd-detail ms-auto">{count}</span>
                  <svg className="dd-icon dd-arrow" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 9 L12 15 L18 9" />
                  </svg>
                </button>

                <div className={isOpen ? 'dd-fold open' : 'dd-fold'}>
                  <div>
                    {university.faculties.map((faculty) => (
                      <div key={faculty.id}>
                        <div className="dd-faculty">{faculty.name}</div>
                        {faculty.programs.map((program) => (
                          <DropdownRow
                            key={program.id}
                            text={program.name}
                            selected={String(program.id) === value}
                            onClick={() => onChange(String(program.id))}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}

          {visible.length === 0 && (
            <p className="text-body-secondary px-3 py-3 mb-0">No program with that name.</p>
          )}
        </div>
      </DropdownShell>
      {error && <div className="form-text text-danger">Couldn't load study programs: {error}</div>}
    </>
  )
}
