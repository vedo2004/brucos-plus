import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import type { LecturePost, PostDetail, PostInput } from '../../types'
import PageHeader from '../../components/PageHeader'
import PostForm from '../../components/PostForm'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'

// Where Cancel and Save take you: the My posts tab (step 9 keeps the tab in the URL)
const MY_POSTS = '/instructions?tab=mine'

// INS-02: the owner edits their post. Same form as New post, filled in with the post's values.
// The server checks the owner again when saving (403); this page only hides the form from others.
export default function EditPostPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [post, setPost] = useState<PostDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the post whose id is in the URL (GET /api/posts/:id from step 4)
  useEffect(() => {
    api
      .get<PostDetail>(`/posts/${id}`)
      .then((data) => setPost(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  // PostForm calls this with checked data. If the server says no (400, 403),
  // api.put throws, and PostForm shows the message above the form.
  async function savePost(input: PostInput) {
    await api.put<LecturePost>(`/posts/${id}`, input)
    navigate(MY_POSTS)
  }

  // Pick what goes under the header: spinner, error, "not yours", or the form
  let content: ReactNode
  if (loading) {
    content = <Loading />
  } else if (error || !post) {
    content = <ErrorMessage message={error ?? 'Offer not found'} />
  } else if (post.ownerId !== user?.id) {
    content = <ErrorMessage message="You can only edit your own offers." />
  } else {
    content = (
      <div className="card">
        <div className="card-body p-4">
          <PostForm initial={post} submitLabel="Save changes" onSubmit={savePost} />
        </div>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <PageHeader
            title="Edit offer"
            subtitle="Change your offer's details."
            actions={
              <Link to={MY_POSTS} className="btn btn-outline-secondary">
                Cancel
              </Link>
            }
          />
          {content}
        </div>
      </div>
    </div>
  )
}
