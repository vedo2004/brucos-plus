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
