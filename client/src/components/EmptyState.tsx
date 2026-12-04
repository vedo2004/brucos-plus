// NFR-04: shared empty state, e.g. <EmptyState text="No scholarships for your program yet" />
type EmptyStateProps = {
  text: string
}

export default function EmptyState({ text }: EmptyStateProps) {
  return <p className="text-muted text-center my-5">{text}</p>
}
