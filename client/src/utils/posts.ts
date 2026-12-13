import type { InstructorRating } from '../types'

// INS-01, INS-03: a post's price as text. null (no price) → "Free", 15 → "15 KM".
// My posts, All posts and the post detail page all use this, so the text is the same everywhere.
export function formatPrice(pricePerSession: number | null): string {
  return pricePerSession === null ? 'Free' : `${pricePerSession} KM`
}

// INS-11: an instructor's rating as text: "4.3 (12)", or "No ratings yet" when there are none.
// toFixed(1) always shows one decimal, so an average of 4 shows as "4.0", not "4".
export function formatRating(rating: InstructorRating | null): string {
  if (rating === null) {
    return 'No ratings yet'
  }
  return `${rating.average.toFixed(1)} (${rating.count})`
}
