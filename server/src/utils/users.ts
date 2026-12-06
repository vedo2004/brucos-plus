// The user fields that are safe to send to the browser (never passwordHash).
// Used with Prisma's select: prisma.user.findUnique({ where, select: publicUserFields })
export const publicUserFields = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  placeOfBirth: true,
  avatarUrl: true,
  studyProgramId: true,
} as const