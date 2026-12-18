import { Route, Routes } from 'react-router'
import ScholarshipsPage from '../pages/ScholarshipsPage'
import ScholarshipDetailPage from '../pages/ScholarshipDetailPage'
import NotFoundPage from '../pages/NotFoundPage'

// NFR-07: every page of the Scholarships section. App.tsx sends all of /scholarships/* here, already
// behind ProtectedRoute. Paths are relative to /scholarships.
export default function ScholarshipRoutes() {
  return (
    <Routes>
      <Route index element={<ScholarshipsPage />} /> {/* /scholarships (SCH-01) */}
      <Route path=":id" element={<ScholarshipDetailPage />} /> {/* /scholarships/3 (SCH-03) */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}