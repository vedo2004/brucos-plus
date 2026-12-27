// Types are needed so that frontend knows in which format will backend response come
export type Role = 'STUDENT' | 'ADMIN'

export type User = {
  id: number
  email: string
  firstName: string
  lastName: string
  role: Role
  placeOfBirth: string | null
  avatarUrl: string | null
  studyProgramId: number
}

export type StudyProgram = {
  id: number
  name: string
  facultyId: number
}

export type Faculty = {
  id: number
  name: string
  address: string
  latitude: number
  longitude: number
  universityId: number
  programs: StudyProgram[]
}

export type University = {
  id: number
  name: string
  emailDomain: string
  faculties: Faculty[]
}

// LIFE-06: one place on a guide's map (GET /api/guides/:id → locations)
export type GuideLocation = {
  id: number
  guideId: number
  name: string
  address: string
  latitude: number
  longitude: number
}

// LIFE-01, LIFE-02: what GET /api/guides sends (one row of the StudentGuide table)
export type StudentGuide = {
  id: number
  title: string
  category: string
  summary: string
  content: string
  officialUrl: string
  imageUrl: string
  createdAt: string
  locations?: GuideLocation[] // LIFE-06: only GET /api/guides/:id sends this
}

// LIFE-01: the tabs, in this order. Must match the categories used in the seed exactly.
export const GUIDE_CATEGORIES = ['Transport', 'Banking', 'Telecom plans', 'Health', 'Other']

// SCH-01: what GET /api/scholarships sends (one row of the Scholarship table)
export type Scholarship = {
  id: number
  name: string
  provider: string
  shortDescription: string
  description: string
  eligibility: string
  amount: string
  deadline: string
  applicationUrl: string
  openToAll: boolean
  createdAt: string
}

// ADM-05: GET /api/scholarships/:id also sends the programs it is for (empty when open to all)
export type ScholarshipDetail = Scholarship & {
  programs: { id: number; name: string }[]
}

// ADM-06: one user in the admin list (GET /api/admin/users). Never has passwordHash.
export type AdminUser = {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
  emailVerified: boolean
  createdAt: string
  studyProgram: {
    name: string
    faculty: { university: { name: string } }
  }
}

// INS-01: the session lengths a post can have, in minutes. Must match SESSION_LENGTHS on the server.
export const SESSION_LENGTHS = [30, 45, 60, 90, 120]

// INS-01, INS-05: one weekly time slot as the API sends and receives it,
// e.g. { weekday: 4, start: "18:15", end: "20:15" } = Thursday 18:15–20:15
export type AvailabilitySlot = {
  weekday: number // 1 = Monday … 7 = Sunday
  start: string // "HH:MM"
  end: string // "HH:MM"
}

// INS-01, INS-05: weekday names; WEEKDAYS[weekday - 1] gives the label (1 = Monday)
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// INS-01: at most this many slots per post. Must match MAX_SLOTS on the server.
export const MAX_SLOTS = 10

// INS-01: one post as the server sends it (one row of the LecturePost table)
export type LecturePost = {
  id: number
  title: string
  course: string
  description: string
  experience: string
  skills: string
  sessionLength: number
  pricePerSession: number | null // null = "Free"
  isActive: boolean // false = paused (INS-16)
  contactByEmail: boolean // INS-01, INS-05: "Also open to other times by email"
  isOnline: boolean // INS-18: false = in person
  place: string | null // INS-18: where to meet, or the meeting link (null when the server hides it)
  ownerId: number
  studyProgramId: number
  createdAt: string
}

// INS-02: one of your own posts, as GET /api/posts/mine sends it (the post plus its program's name)
export type MyPost = LecturePost & {
  studyProgram: { name: string }
}

// INS-03, INS-11: an instructor's average rating, as GET /api/posts sends it.
// The post's rating is null when the instructor has no ratings yet ("No ratings yet").
export type InstructorRating = {
  average: number // rounded to 1 decimal by the server, e.g. 4.3
  count: number // how many students rated
}

// INS-03, INS-05: one post with its owner's public info, its program's name and the owner's rating.
// GET /api/posts sends a list of these (All posts), GET /api/posts/:id sends one (post detail).
// The owner never has email or passwordHash.
export type PublicPost = LecturePost & {
  owner: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'>
  studyProgram: { name: string }
  rating: InstructorRating | null
}

// ADM-07: one post in the admin panel, as GET /api/admin/posts sends it (paused ones too, no rating)
export type AdminPost = Omit<PublicPost, 'rating'>

// INS-01, INS-05: one post as GET /api/posts/:id sends it: a PublicPost plus its weekly slots
// and ownerEmail. Only the detail answer has these (the All posts and My posts lists don't).
export type PostDetail = PublicPost & {
  availability: AvailabilitySlot[]
  // INS-05: the owner's email, only when the post has contactByEmail (the "Email <first name>"
  // link); otherwise null. Never inside owner: owner stays public (id, name, picture).
  ownerEmail: string | null
}

// INS-01, INS-02: what the post form sends to POST /api/posts and PUT /api/posts/:id
export type PostInput = {
  title: string
  course: string
  description: string
  experience: string
  skills: string
  sessionLength: number
  pricePerSession: number | null
  studyProgramId: number
  availability: AvailabilitySlot[] // INS-01: 1–10 weekly slots
  contactByEmail: boolean // INS-01: "Also open to other times by email"
  isOnline: boolean // INS-18
  place: string | null // INS-18: required by the server
}

// INS-06: a student books 1–3 back-to-back sessions in one request. Must match MAX_SESSIONS on the server.
export const MAX_SESSIONS = 3

// INS-06: one start time as GET /api/posts/:id/slots sends it
export type StartTime = {
  time: string // "18:00", Sarajevo time, for the button
  startTime: string // the exact moment (ISO, UTC); sent back unchanged when booking
  status: 'free' | 'taken' | 'past'
}

// INS-06: one availability slot of the chosen day, with its start times
export type DaySlot = {
  start: string // "18:00"
  end: string // "20:00"
  times: StartTime[]
}

// INS-06: the whole answer of GET /api/posts/:id/slots?date=YYYY-MM-DD
export type DaySlots = {
  date: string // "2026-12-24"
  sessionLength: number
  slots: DaySlot[] // [] = no availability that day
}

// INS-15: one holiday, as GET /api/holidays sends it (only today → +30 days)
export type Holiday = {
  date: string // "2027-01-01"
  name: string // "New Year's Day"
}

// INS-06: what the booking page sends to POST /api/appointments
export type BookingInput = {
  postId: number
  startTime: string // a StartTime.startTime
  sessions: number // 1–3
  studentNote: string // empty = no note
}

// INS-06, INS-07: the 4 stored statuses ("Completed" is worked out, never stored)
export type AppointmentStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'CANCELLED'

// INS-06, INS-07: one row of the Appointment table, as POST /api/appointments and
// PATCH /api/appointments/:id/approve, /decline and /cancel send it back
export type Appointment = {
  id: number
  postId: number
  studentId: number
  startTime: string
  endTime: string
  status: AppointmentStatus
  studentNote: string | null
  ownerMessage: string | null // INS-07: decline reason
  cancelReason: string | null // INS-12: why the student cancelled
  createdAt: string
}

// INS-07: one request on MY posts, as GET /api/appointments/received sends it:
// the appointment plus its post (title, session length) and the student's public info.
// The student never has email or passwordHash.
export type ReceivedRequest = Appointment & {
  post: Pick<LecturePost, 'id' | 'title' | 'sessionLength'>
  student: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'> & {
    studyProgram: { name: string }
  }
}

// INS-19: one approved lesson on MY posts, as GET /api/appointments/teaching sends it. Here the student
// has an email: I approved the request, so we may contact each other (INS-18).
export type TeachingLesson = Appointment & {
  post: Pick<LecturePost, 'id' | 'title' | 'sessionLength' | 'pricePerSession' | 'isOnline' | 'place'>
  student: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl' | 'email'> & {
    studyProgram: { name: string }
  }
}

// INS-09: one appointment I booked, as GET /api/appointments/mine sends it:
// the appointment plus its post (title, session length, price) and the instructor (the post's owner)
// with public info only. The instructor never has email or passwordHash.
export type MyAppointment = Appointment & {
  post: Pick<LecturePost, 'id' | 'title' | 'sessionLength' | 'pricePerSession' | 'isOnline' | 'place'> & {
    owner: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'>
  }
  tutorEmail: string | null // INS-18: only on an approved lesson, for "Message tutor"
  myRating: number | null // INS-10: my score for this instructor; null = not rated yet
}

// INS-10: one row of the Rating table, as PUT /api/instructors/:id/rating sends it back
export type Rating = {
  id: number
  studentId: number
  instructorId: number
  score: number // 1–5
  createdAt: string
}

// DORM-01, DORM-02: what GET /api/dormitories sends (one row of the Dormitory table)
export type Dormitory = {
  id: number
  name: string
  shortDescription: string
  description: string
  pricePerMonth: number
  address: string
  latitude: number
  longitude: number
  roomTypes: string
  amenities: string
  contact: string
  imageUrl: string
  applicationUrl: string
  createdAt: string
  distanceKm: number // DORM-06: from the logged-in user's faculty, calculated on the server
}

// DORM-03, DORM-07: what GET /api/dormitories/faculty sends (the faculty marker)
export type FacultyLocation = {
  name: string
  latitude: number
  longitude: number
}
