import { Route, Routes } from 'react-router'
import InstructionsPage from '../pages/instructions/InstructionsPage'
import NewPostPage from '../pages/instructions/NewPostPage'
import PostDetailPage from '../pages/instructions/PostDetailPage'
import EditPostPage from '../pages/instructions/EditPostPage'
import ComingSoonPage from '../pages/ComingSoonPage'
import NotFoundPage from '../pages/NotFoundPage'

// NFR-07: every page of the Instructions section. App.tsx sends all of /instructions/* here, already
// behind ProtectedRoute. Paths are relative to /instructions.
export default function InstructionRoutes() {
  return (
    <Routes>
      <Route index element={<InstructionsPage />} /> {/* /instructions (INS-02) */}
      <Route path="new" element={<NewPostPage />} /> {/* /instructions/new (INS-01) */}
      <Route path=":id" element={<PostDetailPage />} /> {/* /instructions/3 (INS-05) */}
      <Route path=":id/edit" element={<EditPostPage />} /> {/* /instructions/3/edit (INS-02) */}
      <Route path=":id/book" element={<ComingSoonPage title="Book appointment" reqIds="INS-06" />} /> {/* INS-06 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}