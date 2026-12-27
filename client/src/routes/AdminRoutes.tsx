import { Navigate, Route, Routes } from 'react-router'
import AdminLayout from '../pages/admin/AdminLayout'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminDormitoriesPage from '../pages/admin/AdminDormitoriesPage'
import AdminDormitoryFormPage from '../pages/admin/AdminDormitoryFormPage'
import AdminGuidesPage from '../pages/admin/AdminGuidesPage'
import AdminGuideFormPage from '../pages/admin/AdminGuideFormPage'
import AdminScholarshipsPage from '../pages/admin/AdminScholarshipsPage'
import AdminScholarshipFormPage from '../pages/admin/AdminScholarshipFormPage'
import AdminPostsPage from '../pages/admin/AdminPostsPage'
import NotFoundPage from '../pages/NotFoundPage'

// NFR-07: every page of the admin panel. App.tsx sends all of /admin/* here, already behind
// ProtectedRoute adminOnly (ADM-02). Paths are relative to /admin.
export default function AdminRoutes() {
  return (
    <Routes>
      {/* AdminLayout draws the header and the tabs; the open tab's page shows at its <Outlet /> */}
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/users" replace />} /> {/* /admin → Users */}
        <Route path="users" element={<AdminUsersPage />} /> {/* ADM-06 */}
        <Route path="dormitories" element={<AdminDormitoriesPage />} /> {/* ADM-03 */}
        <Route path="dormitories/new" element={<AdminDormitoryFormPage />} />
        <Route path="dormitories/:id/edit" element={<AdminDormitoryFormPage />} />
        <Route path="guides" element={<AdminGuidesPage />} /> {/* ADM-04 */}
        <Route path="guides/new" element={<AdminGuideFormPage />} />
        <Route path="guides/:id/edit" element={<AdminGuideFormPage />} />
        <Route path="scholarships" element={<AdminScholarshipsPage/>} />
        <Route path="scholarships/new" element={<AdminScholarshipFormPage/>} />
        <Route path="scholarships/:id/edit" element={<AdminScholarshipFormPage/>} />
        <Route path="tutoring" element={<AdminPostsPage />} /> {/* ADM-07 */}
        <Route path="instructions" element={<Navigate to="/admin/tutoring" replace />} /> {/* the old address */}
      </Route>
      {/* Outside AdminLayout, so an unknown address shows the normal "Page not found" */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}