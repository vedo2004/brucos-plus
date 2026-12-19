import { Route, Routes } from 'react-router'
import StudentLifePage from '../pages/StudentLifePage'
import StudentGuideDetailPage from '../pages/StudentGuideDetailPage'
import NotFoundPage from '../pages/NotFoundPage'

// NFR-07: every page of the Student life section. App.tsx sends all of /student-life/* here, already
// behind ProtectedRoute. Paths are relative to /student-life.
export default function StudentLifeRoutes() {
  return (
    <Routes>
      <Route index element={<StudentLifePage />} /> {/* /student-life (LIFE-01) */}
      <Route path=":id" element={<StudentGuideDetailPage />} /> {/* /student-life/3 (LIFE-02) */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}