import { Route, Routes } from 'react-router'
import InstructionsPage from '../pages/instructions/InstructionsPage'
import NewPostPage from '../pages/instructions/NewPostPage'
import PostDetailPage from '../pages/instructions/PostDetailPage'
import EditPostPage from '../pages/instructions/EditPostPage'
import BookingPage from '../pages/instructions/BookingPage'
import NotFoundPage from '../pages/NotFoundPage'

// NFR-07: every page of the Instructions section. App.tsx sends all of /tutoring/* here, already
// behind ProtectedRoute. Paths are relative to /tutoring.
export default function InstructionRoutes() {
  return (
    <Routes>
      <Route index element={<InstructionsPage />} /> {/* /tutoring (INS-02) */}
      <Route path="new" element={<NewPostPage />} /> {/* /tutoring/new (INS-01) */}
      <Route path=":id" element={<PostDetailPage />} /> {/* /tutoring/3 (INS-05) */}
      <Route path=":id/edit" element={<EditPostPage />} /> {/* /tutoring/3/edit (INS-02) */}
      <Route path=":id/book" element={<BookingPage />} /> {/* /tutoring/3/book (INS-06) */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
