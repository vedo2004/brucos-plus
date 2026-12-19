import { WEEKDAYS, type AvailabilitySlot } from '../types'

// "18:15" → 1095 and 1095 → "18:15", the same idea as the server's helpers
function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function toTime(totalMinutes: number): string {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const minutes = String(totalMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

// INS-01: what's wrong with each row (null = nothing). The same rules as the server's
// readAvailability, checked while the user picks, so mistakes show under the row right away.
// The 07:00–22:00 and quarter-hour rules need no check here: TimePicker can't pick anything else.
export function findSlotProblems(slots: AvailabilitySlot[], sessionLength: number): (string | null)[] {
  return slots.map((slot, index) => {
    const start = toMinutes(slot.start)
    const end = toMinutes(slot.end)

    if (end <= start) {
      return 'Until must be later than From'
    }
    if (end - start < sessionLength) {
      return `Must be at least one session long (${sessionLength} minutes)`
    }

    // Two slots overlap when each one starts before the other ends (touching is fine)
    const overlaps = slots.some(
      (other, otherIndex) =>
        otherIndex !== index &&
        other.weekday === slot.weekday &&
        start < toMinutes(other.end) &&
        toMinutes(other.start) < end,
    )
    if (overlaps) {
      return `Overlaps another ${WEEKDAYS[slot.weekday - 1]} slot`
    }

    return null
  })
}

// INS-01: a new row. After an existing row: the next day with the same times (quick to fill in a
// weekly routine). The very first row: Monday from 18:00, exactly one session long.
export function newSlot(slots: AvailabilitySlot[], sessionLength: number): AvailabilitySlot {
  const last = slots[slots.length - 1]
  if (last) {
    return { weekday: (last.weekday % 7) + 1, start: last.start, end: last.end }
  }
  return { weekday: 1, start: '18:00', end: toTime(18 * 60 + sessionLength) }
}
