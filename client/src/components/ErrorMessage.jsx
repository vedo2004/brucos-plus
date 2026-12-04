// NFR-04: shared error state
export default function ErrorMessage({ message }) {
  if (!message) return null
  return <div className="alert alert-danger my-3">{message}</div>
}
