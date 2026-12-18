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