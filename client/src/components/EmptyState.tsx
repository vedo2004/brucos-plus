// Example use-case: "No available scholarships for your study program"
type Props = {
  text: string
}

export default function EmptyState({ text }: Props) {
  return <p className="text-muted text-center my-5">{text}</p>
}