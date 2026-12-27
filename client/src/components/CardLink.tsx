import type { MouseEvent } from 'react'
import { Link, useNavigate, type LinkProps } from 'react-router'
import { canMoveCard, moveCard } from '../utils/cardTransition'

type Props = LinkProps & {
  to: string // the opened page, e.g. "/student-life/5"
}

// UI-12: the link on a card in a list. The card grows into the page it opens (cardTransition.ts).
export default function CardLink(props: Props) {
  const navigate = useNavigate()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Ctrl + click (new tab) and the others stay as the browser does them
    if (!canMoveCard() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    moveCard(
      event.currentTarget.closest<HTMLElement>('.card'),
      () => navigate(props.to, { state: props.state }),
      () => document.querySelector<HTMLElement>('.detail-hero'),
    )
  }

  return <Link {...props} onClick={handleClick} />
}