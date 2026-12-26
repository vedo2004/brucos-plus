import { useEffect, useRef } from 'react'

// For a tab pill that can be swiped on phones (.tab-switch-lg): put the returned ref on the pill,
// and the open tab is scrolled to the middle of it, on load and after every change.
export function useOpenTabInView(openTab: string) {
  const pill = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // inline = sideways, block = up/down: "nearest" keeps the page itself where it is
    pill.current?.querySelector('.active')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [openTab])

  return pill
}
