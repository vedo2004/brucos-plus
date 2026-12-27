import { HttpError } from '../middleware/errors'
import { isWebUrl, requireString } from './validation'

// INS-18: the longest place or link. Must match MAX_PLACE_LENGTH in PostForm.tsx.
const MAX_PLACE_LENGTH = 300

// INS-18: where the lessons are. In person: a place. Online: the meeting link, which the page turns
// into a real link, so it must start with http:// or https:// (isWebUrl also refuses "javascript:").
export function requirePlace(value: unknown, isOnline: boolean): string {
  const place = requireString(value, isOnline ? 'Meeting link' : 'Place')
  if (place.length > MAX_PLACE_LENGTH) {
    throw new HttpError(400, `The place or link can be at most ${MAX_PLACE_LENGTH} characters`)
  }
  if (isOnline && !isWebUrl(place)) {
    throw new HttpError(400, 'The meeting link must start with http:// or https://')
  }
  return place
}

// INS-18: what every logged-in student may see. A place in person helps to decide before booking,
// but the meeting link is only for students with an approved lesson (GET /api/appointments/mine).
export function publicPlace(post: { isOnline: boolean; place: string | null }): string | null {
  return post.isOnline ? null : post.place
}
