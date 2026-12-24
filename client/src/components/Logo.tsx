type Props = {
  className?: string // the size, e.g. "logo-footer"; without it the logo has the navbar's size
}

// UI-08: the official Brucoš+ logo. Both versions are always there; index.css shows the one that
// fits the theme (.logo-light = dark letters for light mode, .logo-dark = white letters for dark mode).
export default function Logo({ className = '' }: Props) {
  return (
    <>
      <img src="/images/logo/logo-light.png" className={`logo logo-light ${className}`} width={749} height={240} alt="Brucoš+" />
      <img src="/images/logo/logo-dark.png" className={`logo logo-dark ${className}`} width={728} height={240} alt="Brucoš+" />
    </>
  )
}