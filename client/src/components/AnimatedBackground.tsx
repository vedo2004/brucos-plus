// The moving "wallpaper" behind the whole app: three soft color clouds that drift slowly.
// All styling and motion is in index.css (.bg-clouds, .cloud).
export default function AnimatedBackground() {
  return (
    <div className="bg-clouds" aria-hidden="true">
      <div className="cloud cloud-blue"></div>
      <div className="cloud cloud-gold"></div>
      <div className="cloud cloud-sky"></div>
    </div>
  )
}