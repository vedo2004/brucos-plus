import { HttpError } from '../middleware/errors'
import { addDays, sarajevoToUtc } from './time'
import { minutesToTime } from './validation'

// INS-06: works out the start times a student can pick on one day.
// The slots route (step 3) shows them, and the booking route (step 4) checks the student's pick
// against the same list, so what the page offers and what the server accepts never disagree.

// INS-06: a student books 1–3 back-to-back sessions in one request
export const MAX_SESSIONS = 3

const MINUTE_MS = 60 * 1000

// One availability slot on that weekday, as AvailabilitySlot stores it (minutes after midnight)
type SlotWindow = { startMinute: number; endMinute: number }

// One of the instructor's PENDING or APPROVED appointments
type Busy = { startTime: Date; endTime: Date }

export type StartTimeStatus = 'free' | 'taken' | 'past'

// One button on the booking page
export type StartTime = {
  time: string // "18:00", Sarajevo time, for the button text
  startTime: string // the exact moment (ISO, UTC) the page sends back when booking
  status: StartTimeStatus
}

// One availability slot of that day with all its start times
export type DaySlot = {
  start: string // "18:00"
  end: string // "20:00"
  times: StartTime[]
}

// INS-06: the moments where a Sarajevo day starts and the next one starts, for loading
// the instructor's appointments of that day from the database
export function sarajevoDayRange(dateText: string): { from: Date; to: Date } {
  return { from: sarajevoToUtc(dateText, 0), to: sarajevoToUtc(addDays(dateText, 1), 0) }
}

// Two time spans overlap when each one starts before the other ends.
// 18:00–19:00 and 19:00–20:00 don't overlap: back to back is fine.
function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && bStart < aEnd
}

// INS-06: every start time of the day's slots, each marked free, taken or past.
// In each slot: start at the slot's start, step = session length, the last session ends by the
// slot's end (ending exactly then is allowed). Thu 18:00–20:00 at 45 min → 18:00, 18:45.
export function buildDaySlots(
  dateText: string,
  windows: SlotWindow[],
  sessionLength: number,
  busy: Busy[],
  now: Date = new Date(),
): DaySlot[] {
  // Sorted by start, so the page shows morning slots first
  const sorted = [...windows].sort((a, b) => a.startMinute - b.startMinute)

  return sorted.map((window) => {
    const times: StartTime[] = []

    for (let minute = window.startMinute; minute + sessionLength <= window.endMinute; minute += sessionLength) {
      const start = sarajevoToUtc(dateText, minute)
      const end = new Date(start.getTime() + sessionLength * MINUTE_MS)

      let status: StartTimeStatus = 'free'
      if (start <= now) {
        status = 'past'
      } else if (busy.some((appointment) => overlaps(start, end, appointment.startTime, appointment.endTime))) {
        status = 'taken'
      }

      times.push({ time: minutesToTime(minute), startTime: start.toISOString(), status })
    }

    return { start: minutesToTime(window.startMinute), end: minutesToTime(window.endMinute), times }
  })
}

// INS-06: reads `sessions` from the request body: a whole number 1–3. Throws 400 otherwise.
export function readSessions(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > MAX_SESSIONS) {
    throw new HttpError(400, `Sessions must be a whole number from 1 to ${MAX_SESSIONS}`)
  }
  return value
}

// INS-06: checks the student's pick: `sessions` back-to-back times that begin at `startTime`.
// They must all be in the same slot (400), not passed (400) and not taken (409).
// Because the page sends only the first time + how many, the times are always back to back.
export function checkPick(daySlots: DaySlot[], startTime: string, sessions: number): void {
  const slot = daySlots.find((s) => s.times.some((t) => t.startTime === startTime))
  if (!slot) {
    throw new HttpError(400, "That time is not one of this post's start times")
  }

  const first = slot.times.findIndex((t) => t.startTime === startTime)
  const picked = slot.times.slice(first, first + sessions)

  if (picked.length < sessions) {
    throw new HttpError(400, 'The sessions run past the end of this time slot')
  }
  if (picked.some((t) => t.status === 'past')) {
    throw new HttpError(400, 'That time has already passed')
  }
  if (picked.some((t) => t.status === 'taken')) {
    throw new HttpError(409, 'Someone already booked this time. Pick another one')
  }
}
