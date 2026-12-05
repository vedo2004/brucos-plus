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