import type { InstructorRating } from '../types'
import { formatRating } from '../utils/posts'

type Props = {
  rating: InstructorRating | null // null = nobody has rated the instructor yet
}

// INS-11: the average as 5 stars filled exactly to it (4.3 = 4 full stars + 30% of the fifth),
// then the number and count. With no ratings: only the text, no stars.
export default function StarRating({ rating }: Props) {
  if (rating === null) {
    return <span>{formatRating(rating)}</span>
  }

  const fillWidth = `${(rating.average / 5) * 100}%`

  return (
    <span>
      <span
        className="star-rating"
        role="img"
        aria-label={`${rating.average.toFixed(1)} out of 5 stars`}
      >
        ★★★★★
        <span className="star-rating-fill" style={{ width: fillWidth }}>
          ★★★★★
        </span>
      </span>{' '}
      {formatRating(rating)}
    </span>
  )
}
