import { WEEKDAYS_SHORT, type AvailabilitySlot, type Holiday } from '../types'
import { formatLongDate, type BookingDay } from '../utils/booking'
import { formatAvailability } from '../utils/posts'

type Props = {
  days: BookingDay[] // today and the next 30 days
  availability: AvailabilitySlot[] // the post's weekly slots
  holidays: Holiday[] // INS-15: holidays in these days
  selected: string | null // the picked date, e.g. "2026-12-24"
  onPick: (date: string) => void
  ownerName: string // the instructor's first name, for the texts
}

// INS-06, step 1 (Day): one button per day. Days whose weekday has no availability slot are
// greyed out and can't be picked. A sideways strip on a phone, a 7-column calendar on a laptop
// (the CSS in index.css switches between them).
// INS-15: holidays are greyed out too, and listed under the days with their names.
export default function DayPicker({ days, availability, holidays, selected, onPick, ownerName }: Props) {
  // The post's times on one weekday, e.g. ["09:00–12:00", "16:00–19:00"]
  function timesOn(weekday: number): string[] {
    return availability
      .filter((slot) => slot.weekday === weekday)
      .map((slot) => `${slot.start}–${slot.end}`)
  }

  // Laptop calendar: empty cells before today, so today sits under its weekday (Mon = 0 empty cells)
  const blanks = days.length > 0 ? days[0].weekday - 1 : 0
  const selectedDay = days.find((day) => day.date === selected) ?? null

  return (
    <div className="row g-4">
      <div className="col-12 col-lg-8">
        <h2 className="h4 fw-bold mb-1">Pick a day</h2>
        <p className="small text-body-secondary mb-3">
          Today up to 30 days ahead. Only days when {ownerName} is available can be picked.
        </p>

        {/* Weekday names above the calendar (laptop only; on a phone each day shows its own) */}
        <div className="booking-weekdays" aria-hidden="true">
          {WEEKDAYS_SHORT.map((name) => (
            <div key={name}>{name}</div>
          ))}
        </div>

        <div className="booking-days">
          {Array.from({ length: blanks }, (_, index) => (
            <div key={`blank-${index}`} className="booking-day-blank" />
          ))}

          {days.map((day) => {
            const holiday = holidays.find((h) => h.date === day.date) // INS-15
            const available = timesOn(day.weekday).length > 0 && !holiday
            // For screen readers: why this day can't be picked
            const reason = holiday ? `, ${holiday.name}, holiday` : available ? '' : ', not available'
            const isSelected = day.date === selected
            return (
              <button
                key={day.date}
                type="button"
                className={`booking-day${isSelected ? ' selected' : ''}`}
                disabled={!available}
                aria-pressed={isSelected}
                aria-label={`${formatLongDate(day.date)}${reason}`}
                onClick={() => onPick(day.date)}
              >
                <span className="booking-day-weekday">{day.weekdayShort}</span>
                <span className="booking-day-number">{day.day}</span>
                <span className="booking-day-month">{day.monthShort}</span>
              </button>
            )
          })}
        </div>

        {/* INS-15: which of the grey days are holidays */}
        {holidays.length > 0 && (
          <p className="small text-body-secondary mt-3 mb-0">
            <span className="fw-bold">Holidays, no booking:</span>{' '}
            {holidays.map((h) => `${formatLongDate(h.date)} (${h.name})`).join(' · ')}
          </p>
        )}
      </div>

      <aside className="col-12 col-lg-4">
        <div className="p-3 rounded-4 border mb-3">
          <p className="small fw-bold text-uppercase text-body-secondary mb-2">Selected day</p>
          {selectedDay ? (
            <>
              <div className="fw-bold fs-5">{formatLongDate(selectedDay.date)}</div>
              <div className="small text-body-secondary">Available {timesOn(selectedDay.weekday).join(', ')}</div>
            </>
          ) : (
            <div className="text-body-secondary">Pick a day to see when {ownerName} is free.</div>
          )}
        </div>

        <p className="small fw-bold text-uppercase text-body-secondary mb-2">{ownerName}'s weekly times</p>
        <p className="small mb-0">{formatAvailability(availability)}</p>
      </aside>
    </div>
  )
}
