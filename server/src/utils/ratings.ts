import prisma from '../prisma'

// INS-11: an instructor's average rating, as the client shows it: "4.3 (12)"
export type InstructorRating = {
  average: number // rounded to 1 decimal, e.g. 4.3
  count: number // how many students rated
}

// INS-03, INS-05, INS-11: the average rating and number of ratings for each instructor id, in ONE query.
// Returns a Map: instructor id → rating. An instructor with no ratings isn't in the Map at all.
export async function getInstructorRatings(instructorIds: number[]): Promise<Map<number, InstructorRating>> {
  // 1. Let the database group the ratings by instructor and work out the average and count for each
  const groups = await prisma.rating.groupBy({
    by: ['instructorId'],
    where: { instructorId: { in: instructorIds } },
    _avg: { score: true },
    _count: { score: true },
  })

  // 2. Put each group into the Map. The average is rounded to 1 decimal (INS-11): 4.333 → 4.3
  const ratings = new Map<number, InstructorRating>()
  for (const group of groups) {
    ratings.set(group.instructorId, {
      average: Math.round((group._avg.score ?? 0) * 10) / 10,
      count: group._count.score,
    })
  }

  return ratings
}
