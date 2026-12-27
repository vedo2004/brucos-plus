// UI-12: a card grows into the page it opens, and shrinks back on the way out.
// The browser does the movement (View Transitions, like the light/dark fade in theme.ts): it takes a
// picture of the old page and moves everything with the same view-transition-name to its new place.

// The part of the card or the page that has the picture: a logo, a photo or a tutor's avatar
const PICTURE = '.detail-picture, .card-img-top, .avatar'

// Older browsers can't do it, and "Reduce motion" asks us not to: then the link is a normal link
export function canMoveCard(): boolean {
  return 'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Give the box and its picture their names, or take them away again
function setNames(box: HTMLElement | null, on: boolean) {
  if (!box) return
  box.style.viewTransitionName = on ? 'detail-card' : ''
  const picture = box.querySelector<HTMLElement>(PICTURE)
  if (picture) picture.style.viewTransitionName = on ? 'detail-picture' : ''
}

// The new page first loads its data, so its box isn't there at once: look again every 20 ms.
// After 1 second we stop waiting, and the pages simply fade.
async function waitFor(find: () => HTMLElement | null): Promise<HTMLElement | null> {
  for (let i = 0; i < 50; i++) {
    const box = find()
    if (box) return box
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  return null
}

// oldBox: what moves on this page. openPage: goes to the new page. findNewBox: where it lands there.
export function moveCard(
  oldBox: HTMLElement | null,
  openPage: () => void,
  findNewBox: () => HTMLElement | null,
) {
  let newBox: HTMLElement | null = null
  setNames(oldBox, true)
  document.documentElement.classList.add('card-moving') // for index.css

  const transition = document.startViewTransition(async () => {
    openPage()
    newBox = await waitFor(findNewBox)
    // The picture should be loaded, or an empty box would fly. But never wait longer than 100 ms:
    // while the screen is frozen for the transition, decode() can be slow to answer.
    const decoded = newBox?.querySelector('img')?.decode().catch(() => {})
    await Promise.race([decoded, new Promise((resolve) => setTimeout(resolve, 100))])
    setNames(oldBox, false)
    setNames(newBox, true)
  })
  // Without the names afterwards, so the light/dark fade and the next card work normally
  transition.finished.finally(() => {
    setNames(newBox, false)
    document.documentElement.classList.remove('card-moving')
  })
}