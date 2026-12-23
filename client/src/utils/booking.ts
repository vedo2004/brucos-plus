import { MAX_SESSIONS, WEEKDAYS, WEEKDAYS_SHORT, type Appointment, type DaySlot, type StartTime } from '../types'

// INS-06, INS-07: helpers for the booking page (Day → Time → Confirm) and request cards. All dates and times are Sarajevo
// time, the same as the server, whatever time zone the student's laptop is set to.

const TIME_ZONE = 'Europe/Sarajevo'

// INS-06: how many days ahead a student can book (today + 30). Must match BOOKING_DAYS on the server.
export const BOOKING_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// ───────────── Step 1: Day ─────────────

// One button in the day strip
export type BookingDay = {
  date: string // "2026-12-24", what the slots route needs
  weekday: number // 1 = Monday … 7 = Sunday, the same numbers as a post's availability
  weekdayShort: string // "Thu"
  day: number // 24
  monthShort: string // "Dec"
}

// Today in Sarajevo as "2026-12-19". The 'en-CA' (Canada) format happens to be YYYY-MM-DD.
function todaySarajevo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date())
}

// "2026-12-24" → a Date at midnight UTC of that day. Only used for counting days and weekdays,
// so it never meets a time zone or a clock change.
function dateAtUtcMidnight(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

// INS-06: the strip: today and the next 30 days (31 buttons)
export function bookingDays(): BookingDay[] {
  const first = dateAtUtcMidnight(todaySarajevo())
  const days: BookingDay[] = []

  for (let i = 0; i <= BOOKING_DAYS; i++) {
    const d = new Date(first.getTime() + i * DAY_MS)
    const jsDay = d.getUTCDay() // 0 = Sunday … 6 = Saturday
    const weekday = jsDay === 0 ? 7 : jsDay
    days.push({
      date: d.toISOString().slice(0, 10), // "2026-12-24T00:00:00.000Z" → "2026-12-24"
      weekday,
      weekdayShort: WEEKDAYS_SHORT[weekday - 1],
      day: d.getUTCDate(),
      monthShort: MONTHS_SHORT[d.getUTCMonth()],
    })
  }
  return days
}

// INS-06: the Confirm step's date: "2026-12-24" → "Thursday, 24 December"
export function formatLongDate(date: string): string {
  const d = dateAtUtcMidnight(date)
  const jsDay = d.getUTCDay()
  const weekday = jsDay === 0 ? 7 : jsDay
  return `${WEEKDAYS[weekday - 1]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

// ───────────── Step 2: Time ─────────────

// INS-06: which part of the day a start time belongs to (the three grids on the Time step)
export type DayPart = 'Morning' | 'Afternoon' | 'Evening'
export const DAY_PARTS: DayPart[] = ['Morning', 'Afternoon', 'Evening']

// Before 12:00 = Morning, 12:00–16:59 = Afternoon, from 17:00 = Evening
export function dayPartOf(time: string): DayPart {
  const hour = Number(time.slice(0, 2))
  if (hour < 12) {
    return 'Morning'
  }
  if (hour < 17) {
    return 'Afternoon'
  }
  return 'Evening'
}

// The student's pick: `count` back-to-back times in one slot, starting at times[first]
export type Selection = {
  slotIndex: number // which slot of the day
  first: number // index of the first picked time in that slot's times
  count: number // 1–3
}

// One button on the Time step: the start time plus where it sits, so a tap knows its neighbours
export type TimeButton = StartTime & {
  slotIndex: number
  index: number
}

// INS-06: every start time of the day, split into Morning / Afternoon / Evening.
// Passed times are left out (the design hides them); taken ones stay and are shown crossed out.
export function groupByDayPart(slots: DaySlot[]): Record<DayPart, TimeButton[]> {
  const groups: Record<DayPart, TimeButton[]> = { Morning: [], Afternoon: [], Evening: [] }
  slots.forEach((slot, slotIndex) => {
    slot.times.forEach((t, index) => {
      if (t.status !== 'past') {
        groups[dayPartOf(t.time)].push({ ...t, slotIndex, index })
      }
    })
  })
  return groups
}

// Is this button one of the picked times?
export function isSelected(selection: Selection | null, button: TimeButton): boolean {
  return (
    selection !== null &&
    button.slotIndex === selection.slotIndex &&
    button.index >= selection.first &&
    button.index < selection.first + selection.count
  )
}

// INS-06: can this button be added to the pick? (the dashed border in the design)
// Yes when it's free, in the same slot, right before or right after the pick, and the pick has
// fewer than 3 times.
export function canExtend(selection: Selection | null, button: TimeButton): boolean {
  if (selection === null || button.status !== 'free') {
    return false
  }
  if (button.slotIndex !== selection.slotIndex || selection.count >= MAX_SESSIONS) {
    return false
  }
  return button.index === selection.first - 1 || button.index === selection.first + selection.count
}

// INS-06: what a tap does (agreed in the design):
// - a time that can be added (dashed) → it joins the pick, before or after
// - the first or last picked time → it's taken off (the only one → nothing picked)
// - any other free time, or a middle picked time → a new pick with just that time
// - a taken time → nothing changes
export function tapTime(selection: Selection | null, button: TimeButton): Selection | null {
  if (button.status !== 'free') {
    return selection
  }

  if (selection !== null && canExtend(selection, button)) {
    const first = Math.min(selection.first, button.index)
    return { slotIndex: selection.slotIndex, first, count: selection.count + 1 }
  }

  if (selection !== null && isSelected(selection, button)) {
    const last = selection.first + selection.count - 1
    if (selection.count === 1) {
      return null
    }
    if (button.index === selection.first) {
      return { ...selection, first: selection.first + 1, count: selection.count - 1 }
    }
    if (button.index === last) {
      return { ...selection, count: selection.count - 1 }
    }
  }

  return { slotIndex: button.slotIndex, first: button.index, count: 1 }
}

// ───────────── Step 3: Confirm ─────────────

// INS-06: the picked times as text, e.g. "11:00–13:00". The end = start + count × session length.
export function formatSelection(slots: DaySlot[], selection: Selection, sessionLength: number): string {
  const start = slots[selection.slotIndex].times[selection.first].time
  const [hours, minutes] = start.split(':').map(Number)
  const endMinutes = hours * 60 + minutes + selection.count * sessionLength
  const end = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`
  return `${start}–${end}`
}

// INS-06: "1 session" / "2 sessions"
export function formatSessions(count: number): string {
  return count === 1 ? '1 session' : `${count} sessions`
}

// INS-06: the total price: sessions × price per session. null (free post) stays null → "Free".
export function totalPrice(pricePerSession: number | null, count: number): number | null {
  return pricePerSession === null ? null : pricePerSession * count
}

// ───────────── Requests and appointments (INS-07, INS-09) ─────────────

const MINUTE_MS = 60 * 1000

// "Tue 22 Dec" and "18:00", always in Sarajevo time
const appointmentDayFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const appointmentTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// INS-07: a request's start and end (ISO, UTC, as the server sends them) as text,
// e.g. "Tue 22 Dec, 18:00–19:00". Lessons are 07:00–22:00, so start and end are always the same day.
export function formatAppointmentTime(startTime: string, endTime: string): string {
  const start = new Date(startTime)
  const end = new Date(endTime)
  return `${appointmentDayFormat.format(start)}, ${appointmentTimeFormat.format(start)}–${appointmentTimeFormat.format(end)}`
}

// INS-07: how many back-to-back sessions one request holds: its length ÷ the post's session length.
// e.g. 18:00–20:00 on a 60-minute post = 2. Show it with formatSessions ("2 sessions").
export function sessionCount(startTime: string, endTime: string, sessionLength: number): number {
  const minutes = (new Date(endTime).getTime() - new Date(startTime).getTime()) / MINUTE_MS
  return Math.round(minutes / sessionLength)
}

// INS-09: what a status badge shows. The 4 stored statuses, plus 2 worked out from the time
// (never stored): "completed" = APPROVED and its end time passed (the same rule as the server;
// INS-10 rates only these), "expired" = PENDING and its start time passed without an answer (INS-07).
export type AppointmentDisplayStatus = 'waiting' | 'approved' | 'declined' | 'cancelled' | 'completed' | 'expired'

// INS-09: works out the badge status from the stored status and the time, every time it's shown
export function getAppointmentStatus(
  appointment: Pick<Appointment, 'status' | 'startTime' | 'endTime'>,
): AppointmentDisplayStatus {
  const now = Date.now()
  const hasStarted = new Date(appointment.startTime).getTime() <= now
  const hasEnded = new Date(appointment.endTime).getTime() <= now

  if (appointment.status === 'PENDING') {
    return hasStarted ? 'expired' : 'waiting'
  }
  if (appointment.status === 'APPROVED') {
    return hasEnded ? 'completed' : 'approved'
  }
  if (appointment.status === 'DECLINED') {
    return 'declined'
  }
  return 'cancelled'
}

// INS-09: true = the appointment goes under History, false = My appointments (upcoming).
// Split by time: its end time has passed, whatever the status. Two exceptions go there right away,
// since the lesson can no longer happen: an expired request, and INS-12: a cancelled one.
export function isPastAppointment(appointment: Pick<Appointment, 'status' | 'startTime' | 'endTime'>): boolean {
  if (appointment.status === 'CANCELLED') {
    return true
  }
  return new Date(appointment.endTime).getTime() <= Date.now() || getAppointmentStatus(appointment) === 'expired'
}

// INS-12: true = the student can still cancel it: PENDING or APPROVED, and not started yet.
// Only decides whether the button shows; the server checks the same rule again.
export function canCancel(appointment: Pick<Appointment, 'status' | 'startTime'>): boolean {
  const isActive = appointment.status === 'PENDING' || appointment.status === 'APPROVED'
  return isActive && new Date(appointment.startTime).getTime() > Date.now()
}

// ───────────── Google Calendar (INS-14) ─────────────

// "2026-12-24T08:00:00.000Z" → "20261224T080000Z", the way Google wants a moment written.
// The Z at the end means UTC, so Google shows the right time in every time zone.
function toGoogleTime(isoTime: string): string {
  return new Date(isoTime).toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z'
}

// INS-14: a link that opens Google Calendar's "new event" page with the title, start and end filled in.
// URLSearchParams writes special characters safely: the "+" in "C++" would otherwise become a space.
export function googleCalendarUrl(title: string, startTime: string, endTime: string): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toGoogleTime(startTime)}/${toGoogleTime(endTime)}`,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}
