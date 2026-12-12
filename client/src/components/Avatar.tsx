import type { User } from '../types'

type AvatarProps = {
  // Only the three fields the picture needs, so other data with these fields works too
  user: Pick<User, 'firstName' | 'lastName' | 'avatarUrl'>
  size?: number // width and height in pixels
}

// AUTH-04: the user's profile picture, or their initials in a circle when they have none
export default function Avatar({ user, size = 40 }: AvatarProps) {
  const style = { width: size, height: size, fontSize: size * 0.4 }

  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt="Profile picture" className="avatar" style={style} />
  }

  const initials = (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase()
  return (
    <span className="avatar" style={style} aria-hidden="true">
      {initials}
    </span>
  )
}