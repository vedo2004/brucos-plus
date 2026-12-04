// Shared types for data that comes from the backend.
// Add a type here whenever you start using a new kind of data (Dormitory, Scholarship, ...).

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