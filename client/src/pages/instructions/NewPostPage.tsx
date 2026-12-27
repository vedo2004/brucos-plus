import { Link, useNavigate } from 'react-router'
import { api } from '../../api'
import type { LecturePost, PostInput } from '../../types'
import PageHeader from '../../components/PageHeader'
import PostForm from '../../components/PostForm'

// INS-01: any student can publish a tutoring post
export default function NewPostPage() {
  const navigate = useNavigate()

  // PostForm calls this with checked data. If the server says no, api.post throws,
  // and PostForm catches it and shows the message above the form.
  async function createPost(input: PostInput) {
    await api.post<LecturePost>('/posts', input)
    navigate('/instructions?tab=mine') // INS-02: your new post shows first in My posts
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <PageHeader
            title="Offer tutoring"
            subtitle="Help other students with a course you know well."
            actions={
              <Link to="/instructions" className="btn btn-outline-secondary">
                Cancel
              </Link>
            }
          />
          <div className="card">
            <div className="card-body p-4">
              <PostForm submitLabel="Publish offer" onSubmit={createPost} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
