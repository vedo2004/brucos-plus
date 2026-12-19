// INS-01: the hours and minutes a slot can use (07:00–22:00, quarter hours only)
const HOURS = Array.from({ length: 16 }, (_, index) => 7 + index) // 7, 8, … 22
const MINUTES = [0, 15, 30, 45]

// 7 → "07", 0 → "00"
function pad(number: number): string {
  return String(number).padStart(2, '0')
}

type Props = {
  id: string // unique per picker, so the label points to the right dropdown
  label: string // "From" or "Until"
  value: string // "HH:MM", e.g. "18:15"
  onChange: (time: string) => void // reports the new "HH:MM" to the parent
}

// INS-01: picks a time like a phone alarm: an hour dropdown and a minute dropdown.
// It keeps no state: it shows `value` and reports a new "HH:MM" through `onChange`.
export default function TimePicker({ id, label, value, onChange }: Props) {
  // "18:15" → hour 18, minute 15
  const [hourText, minuteText] = value.split(':')
  const hour = Number(hourText)
  const minute = Number(minuteText)

  // 22:00 is the latest time, so hour 22 offers only :00
  const minuteOptions = hour === 22 ? [0] : MINUTES

  function changeHour(newHour: number) {
    // Switching to 22 while :30 is picked would make 22:30, so reset the minutes to 00
    const newMinute = newHour === 22 ? 0 : minute
    onChange(`${pad(newHour)}:${pad(newMinute)}`)
  }

  function changeMinute(newMinute: number) {
    onChange(`${pad(hour)}:${pad(newMinute)}`)
  }

  return (
    <div>
      <label htmlFor={`${id}-hour`} className="form-label small mb-1">
        {label}
      </label>
      <div className="d-flex align-items-center gap-1">
        <select
          id={`${id}-hour`}
          className="form-select form-select-sm w-auto"
          aria-label={`${label} hour`}
          value={hour}
          onChange={(event) => changeHour(Number(event.target.value))}
        >
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {pad(h)}
            </option>
          ))}
        </select>
        <span aria-hidden="true">:</span>
        <select
          className="form-select form-select-sm w-auto"
          aria-label={`${label} minutes`}
          value={minute}
          onChange={(event) => changeMinute(Number(event.target.value))}
        >
          {minuteOptions.map((m) => (
            <option key={m} value={m}>
              {pad(m)}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
