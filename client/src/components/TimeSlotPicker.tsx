import { MAX_SESSIONS, type DaySlots } from '../types'
import { DAY_PARTS, canExtend, formatLongDate, groupByDayPart, isSelected, type Selection, type TimeButton } from '../utils/booking'
import Loading from './Loading'
import ErrorMessage from './ErrorMessage'

type Props = {
  date: string // the picked day, e.g. "2026-12-24"
  loading: boolean
  data: DaySlots | null // the day's start times; null while loading or after an error
  error: string | null
  selection: Selection | null // the picked times (1–3 back to back), or null
  onTap: (button: TimeButton) => void
  onChangeDay: () => void
  ownerName: string
  emailLink: string | null // INS-05: "Email <first name>", null when the owner doesn't allow it
}

// INS-06, step 2 (Time): the day's start times in Morning / Afternoon / Evening grids.
// Taken times are crossed out, passed ones hidden. The first tap picks a time; times that can be
// added before or after it get a dashed border (up to 3 back to back, in the same slot).
export default function TimeSlotPicker({
  date,
  loading,
  data,
  error,
  selection,
  onTap,
  onChangeDay,
  ownerName,
  emailLink,
}: Props) {
  const groups = data ? groupByDayPart(data.slots) : null
  // Only the parts of the day that have at least one time, e.g. just Evening
  const parts = groups ? DAY_PARTS.filter((part) => groups[part].length > 0) : []
  // The day's availability as text, e.g. "09:00–12:00, 16:00–19:00"
  const windows = data ? data.slots.map((slot) => `${slot.start}–${slot.end}`).join(', ') : ''

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Pick a time</h2>
          <p className="small text-body-secondary mb-0">
            {formatLongDate(date)}
            {data &&
              ` · available ${windows} · ${data.sessionLength} min sessions, pick up to ${MAX_SESSIONS} in a row`}
          </p>
        </div>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onChangeDay}>
          Change day
        </button>
      </div>

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {groups && parts.length === 0 && (
        <p className="text-body-secondary">No times left on this day. Pick another day.</p>
      )}
      {groups && parts.length > 0 && (
        <div className="booking-time-groups">
          {parts.map((part) => {
            const free = groups[part].filter((button) => button.status === 'free').length
            return (
              <section key={part} className="booking-time-group">
                <div className="d-flex justify-content-between align-items-baseline border-bottom pb-2 mb-3">
                  <h3 className="h6 fw-bold mb-0">{part}</h3>
                  <span className="small text-body-secondary">{free === 0 ? 'Fully booked' : `${free} free`}</span>
                </div>
                <div className="booking-times">
                  {groups[part].map((button) => {
                    const taken = button.status === 'taken'
                    const picked = isSelected(selection, button)
                    const addable = !picked && canExtend(selection, button)

                    let className = 'booking-time'
                    if (taken) {
                      className += ' taken'
                    } else if (picked) {
                      className += ' selected'
                    } else if (addable) {
                      className += ' addable'
                    }

                    return (
                      <button
                        key={button.startTime}
                        type="button"
                        className={className}
                        disabled={taken}
                        aria-pressed={picked}
                        aria-label={`${button.time}${taken ? ', already booked' : addable ? ', can be added' : ''}`}
                        onClick={() => onTap(button)}
                      >
                        {button.time}
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between gap-2 mt-3 small text-body-secondary">
        <span>Dashed times can be added to your booking. Crossed-out times are already booked.</span>
        {emailLink && (
          <span>
            None of these work? <a href={emailLink}>Email {ownerName}</a> to arrange another time.
          </span>
        )}
      </div>
    </div>
  )
}
