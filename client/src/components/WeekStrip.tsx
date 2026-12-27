import { WEEKDAYS_SHORT, type AvailabilitySlot } from '../types'

type Props = {
  slots: AvailabilitySlot[]
}

// INS-05, UI-12: the tutor's weekly times as seven columns, Monday to Sunday. A day can have more than one.
export default function WeekStrip({ slots }: Props) {
  return (
    <ul className="week-strip">
      {WEEKDAYS_SHORT.map((name, index) => {
        const times = slots.filter((slot) => slot.weekday === index + 1) // 1 = Monday

        return (
          <li key={name} className={times.length > 0 ? 'has-times' : undefined}>
            {name}
            {times.length === 0 && <span className="week-time" aria-label="no times" role="img"></span>}
            {times.map((slot) => (
              <span key={slot.start} className="week-time">
                {slot.start}–<br />
                {slot.end}
              </span>
            ))}
          </li>
        )
      })}
    </ul>
  )
}