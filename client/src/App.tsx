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
import ProfilePage from './pages/ProfilePage'
import WelcomePhotoPage from './pages/auth/WelcomePhotoPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminGuidesPage from './pages/admin/AdminGuidesPage'
import AdminGuideFormPage from './pages/admin/AdminGuideFormPage'
import AdminDormitoriesPage from './pages/admin/AdminDormitoriesPage'
import AdminDormitoryFormPage from './pages/admin/AdminDormitoryFormPage'
import EmptyState from './components/EmptyState'
import DormitoryRoutes from './routes/DormitoryRoutes'
import StudentLifeRoutes from './routes/StudentLifeRoutes'
import ScholarshipRoutes from './routes/ScholarshipRoutes'
import InstructionRoutes from './routes/InstructionRoutes'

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

          {/* Dormitories: its pages are in routes/DormitoryRoutes.tsx */}
          <Route path="/dormitories/*" element={<ProtectedRoute><DormitoryRoutes /></ProtectedRoute>} />

          {/* Student life: its pages are in routes/StudentLifeRoutes.tsx */}
          <Route path="/student-life/*" element={<ProtectedRoute><StudentLifeRoutes /></ProtectedRoute>} />

          {/* Scholarships: its pages are in routes/ScholarshipRoutes.tsx */}
          <Route path="/scholarships/*" element={<ProtectedRoute><ScholarshipRoutes /></ProtectedRoute>} />

          {/* Instructions: its pages are in routes/InstructionRoutes.tsx */}
          <Route path="/instructions/*" element={<ProtectedRoute><InstructionRoutes /></ProtectedRoute>} />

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
