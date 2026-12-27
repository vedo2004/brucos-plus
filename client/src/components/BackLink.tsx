import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { canMoveCard, moveCard } from '../utils/cardTransition'

type Props = {
  to: string // the list, e.g. "/student-life?tab=Banking"
  text: string // its name, e.g. "Student life"
}

// UI-12: "← Student life" on top of a detail page. The page shrinks back into its card.
export default function BackLink({ to, text }: Props) {
  const navigate = useNavigate()
  const { pathname } = useLocation() // this page, e.g. "/student-life/5"

  // The card in the list is the one with the link to this page
  function findCard(): HTMLElement | null {
    const card = document.querySelector(`.card a[href="${pathname}"]`)?.closest<HTMLElement>('.card') ?? null
    if (!card) return null

    // The list was seen a moment ago, so its cards don't rise in again (.reveal-card)
    document.querySelectorAll<HTMLElement>('.reveal-card, .reveal-list > *').forEach((element) => {
      element.style.animation = 'none'
      element.style.opacity = '1'
    })
    // A card further down: scroll to it, so you are back where you were
    if (card.getBoundingClientRect().bottom > window.innerHeight) {
      card.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
    return card
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!canMoveCard() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    moveCard(document.querySelector<HTMLElement>('.detail-hero'), () => navigate(to), findCard)
  }

  return (
    <Link to={to} className="btn btn-outline-primary detail-back" onClick={handleClick}>
      <svg className="dd-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12 H5 M11 6 L5 12 L11 18" />
      </svg>
      {text}
    </Link>
  )
}