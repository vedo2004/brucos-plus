import { WEEKDAYS_SHORT, type AvailabilitySlot, type InstructorRating, type LecturePost } from '../types'

// INS-01, INS-03: a post's price as text. null (no price) → "Free", 15 → "15 KM".
// My posts, All posts and the post detail page all use this, so the text is the same everywhere.
export function formatPrice(pricePerSession: number | null): string {
  return pricePerSession === null ? 'Free' : `${pricePerSession} KM`
}

// INS-18: where the lessons are: "Online" or "In person · UNSA campus". Older posts have no place yet.
export function formatPlace(post: Pick<LecturePost, 'isOnline' | 'place'>): string {
  if (post.isOnline) {
    return 'Online'
  }
  return post.place === null ? 'In person' : `In person · ${post.place}`
}

// INS-11: an instructor's rating as text: "4.3 (12)", or "No ratings yet" when there are none.
// toFixed(1) always shows one decimal, so an average of 4 shows as "4.0", not "4".
export function formatRating(rating: InstructorRating | null): string {
  if (rating === null) {
    return 'No ratings yet'
  }
  return `${rating.average.toFixed(1)} (${rating.count})`
}

// INS-05: a post's weekly availability as one line, in the order the server sends it
// (Monday first, earliest first): "Mon 20:00–21:00 · Thu 18:15–20:15".
// WEEKDAYS_SHORT[weekday - 1]: the list starts at 0, our weekdays at 1 (1 = Monday → "Mon").
export function formatAvailability(slots: AvailabilitySlot[]): string {
  return slots
    .map((slot) => `${WEEKDAYS_SHORT[slot.weekday - 1]} ${slot.start}–${slot.end}`)
    .join(' · ')
}
