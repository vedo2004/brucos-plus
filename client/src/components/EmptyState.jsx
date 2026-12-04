// NFR-04: shared empty state, e.g. <EmptyState text="No scholarships for your program yet" />
export default function EmptyState({ text }) {
  return <p className="text-muted text-center my-5">{text}</p>
}
