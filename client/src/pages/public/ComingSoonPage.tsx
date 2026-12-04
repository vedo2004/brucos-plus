// Temporary placeholder. Replace each route in App.jsx with its real page as tasks are done.
type ComingSoonPageProps = {
  title: string
  reqIds?: string // ? = optional prop
}

export default function ComingSoonPage({ title, reqIds }: ComingSoonPageProps) {
  return (
    <div className="container py-5">
      <h1 className="h3">{title}</h1>
      <p className="text-muted">Not built yet{reqIds ? ` (${reqIds})` : ''}.</p>
    </div>
  )
}
