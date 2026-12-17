import { Route, Routes, Navigate } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import ComingSoonPage from './pages/ComingSoonPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/auth/RegisterPage'
import CheckEmailPage from './pages/auth/CheckEmailPage'
import LoginPage from './pages/auth/LoginPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import AnimatedBackground from './components/AnimatedBackground'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import StudentLifePage from './pages/StudentLifePage'
import StudentGuideDetailPage from './pages/StudentGuideDetailPage'
import ProfilePage from './pages/ProfilePage'
import WelcomePhotoPage from './pages/auth/WelcomePhotoPage'
import ScholarshipsPage from './pages/ScholarshipsPage'
import ScholarshipDetailPage from './pages/ScholarshipDetailPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminGuidesPage from './pages/admin/AdminGuidesPage'
import AdminGuideFormPage from './pages/admin/AdminGuideFormPage'
import AdminDormitoriesPage from './pages/admin/AdminDormitoriesPage'
import AdminDormitoryFormPage from './pages/admin/AdminDormitoryFormPage'
import EmptyState from './components/EmptyState'
import NewPostPage from './pages/instructions/NewPostPage'
import InstructionsPage from './pages/instructions/InstructionsPage'
import EditPostPage from './pages/instructions/EditPostPage'
import PostDetailPage from './pages/instructions/PostDetailPage'
import DormitoriesPage from './pages/DormitoriesPage'
import DormitoryDetailPage from './pages/DormitoryDetailPage'

export default function App() {
  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/check-email" element={<CheckEmailPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Dormitories */}
          <Route path="/dormitories" element={<ProtectedRoute><DormitoriesPage /></ProtectedRoute>} />
          <Route path="/dormitories/:id" element={<ProtectedRoute><DormitoryDetailPage /></ProtectedRoute>} />

          {/* Student life */}
          <Route path="/student-life" element={<ProtectedRoute><StudentLifePage /></ProtectedRoute>} />
          <Route path="/student-life/:id" element={<ProtectedRoute><StudentGuideDetailPage /></ProtectedRoute>} />

          {/* Scholarships */}
          <Route path="/scholarships" element={<ProtectedRoute><ScholarshipsPage /></ProtectedRoute>} />
          <Route path="/scholarships/:id" element={<ProtectedRoute><ScholarshipDetailPage /></ProtectedRoute>} />

          {/* Instructions */}
          <Route path="/instructions" element={<ProtectedRoute><InstructionsPage /></ProtectedRoute>} />
          <Route path="/instructions/new" element={<ProtectedRoute><NewPostPage /></ProtectedRoute>} />
          <Route path="/instructions/:id" element={<ProtectedRoute><PostDetailPage /></ProtectedRoute>} />
          <Route path="/instructions/:id/edit" element={<ProtectedRoute><EditPostPage /></ProtectedRoute>} />
          <Route path="/instructions/:id/book" element={<ProtectedRoute><ComingSoonPage title="Book appointment" reqIds="INS-06" /></ProtectedRoute>} />

          {/* Appointments and profile */}
          <Route path="/appointments" element={<ProtectedRoute><ComingSoonPage title="Appointments" reqIds="INS-07, INS-09" /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/welcome/photo" element={<ProtectedRoute><WelcomePhotoPage /></ProtectedRoute>} />

          {/* Admin (ADM-02): AdminLayout draws the header and the tabs, the open tab's page shows inside it */}
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/admin/users" replace />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="dormitories" element={<AdminDormitoriesPage />} />
            <Route path="dormitories/new" element={<AdminDormitoryFormPage />} />
            <Route path="guides" element={<AdminGuidesPage />} />
            <Route path="guides/new" element={<AdminGuideFormPage />} />
            <Route path="dormitories/:id/edit" element={<AdminDormitoryFormPage />} />
            <Route path="guides/:id/edit" element={<AdminGuideFormPage />} />
            <Route path="scholarships" element={<EmptyState text="Not built yet (ADM-05)" />} />
          </Route>

          {/* Anything else */}
          <Route path="*" element={<NotFoundPage />} />


        </Routes>
      </main>
    </>
  )
}
