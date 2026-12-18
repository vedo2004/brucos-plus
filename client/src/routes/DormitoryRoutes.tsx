import { Route, Routes } from 'react-router'
import DormitoriesPage from '../pages/DormitoriesPage'
import DormitoryDetailPage from '../pages/DormitoryDetailPage'
import NotFoundPage from '../pages/NotFoundPage'

// NFR-07: every page of the Dormitories section. App.tsx sends all of /dormitories/* here, already
// behind ProtectedRoute. Paths are relative to /dormitories.
export default function DormitoryRoutes() {
  return (
    <Routes>
      <Route index element={<DormitoriesPage />} /> {/* /dormitories (DORM-01) */}
      <Route path=":id" element={<DormitoryDetailPage />} /> {/* /dormitories/3 (DORM-02) */}
      {/* Any other address inside the section. Needed here: App.tsx's "*" doesn't reach inside. */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}