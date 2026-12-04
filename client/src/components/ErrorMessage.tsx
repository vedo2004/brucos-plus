// NFR-04: shared error state
type ErrorMessageProps = {
  message: string | null
}

export default function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null
  return <div className="alert alert-danger my-3">{message}</div>
}
