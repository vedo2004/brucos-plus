import TimePicker from './TimePicker'
import { MAX_SLOTS, WEEKDAYS, type AvailabilitySlot } from '../types'
import { findSlotProblems, newSlot } from '../utils/availability'

type Props = {
  slots: AvailabilitySlot[] // the rows to show
  sessionLength: number // for the "at least one session long" check and the first row's default
  onChange: (slots: AvailabilitySlot[]) => void // reports the whole new list to PostForm
}

// INS-01: the weekly availability rows of the post form (1 to MAX_SLOTS rows)
export default function AvailabilityEditor({ slots, sessionLength, onChange }: Props) {
  // Worked out on every render, so changing a time or the session length updates the messages at once
  const problems = findSlotProblems(slots, sessionLength)

  // Change one field of one row and keep the rest. A NEW list, so React notices the change.
  function updateSlot(index: number, changes: Partial<AvailabilitySlot>) {
    onChange(slots.map((slot, i) => (i === index ? { ...slot, ...changes } : slot)))
  }

  function removeSlot(index: number) {
    onChange(slots.filter((_, i) => i !== index))
  }

  function addSlot() {
    onChange([...slots, newSlot(slots, sessionLength)])
  }

  return (
    <div>
      {slots.map((slot, index) => (
        <div key={index} className="border rounded p-2 mb-2">
          <div className="d-flex flex-wrap align-items-end gap-3">
            <div>
              <label htmlFor={`slot-${index}-day`} className="form-label small mb-1">
                Day
              </label>
              <select
                id={`slot-${index}-day`}
                className="form-select form-select-sm"
                value={slot.weekday}
                onChange={(event) => updateSlot(index, { weekday: Number(event.target.value) })}
              >
                {WEEKDAYS.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <TimePicker
              id={`slot-${index}-from`}
              label="From"
              value={slot.start}
              onChange={(time) => updateSlot(index, { start: time })}
            />
            <TimePicker
              id={`slot-${index}-until`}
              label="Until"
              value={slot.end}
              onChange={(time) => updateSlot(index, { end: time })}
            />

            {/* At least one slot is required, so the last one can't be removed */}
            {slots.length > 1 && (
              <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => removeSlot(index)}>
                Remove
              </button>
            )}
          </div>

          {problems[index] && <div className="text-danger small mt-1">{problems[index]}</div>}
        </div>
      ))}

      {slots.length < MAX_SLOTS && (
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={addSlot}>
          + Add time slot
        </button>
      )}
      <div className="form-text">
        Up to {MAX_SLOTS} weekly slots between 07:00 and 22:00. Students book sessions inside them.
      </div>
    </div>
  )
}
