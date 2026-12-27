import { Navigate, Route, Routes, useLocation } from 'react-router'
import AnimatedBackground from './components/AnimatedBackground'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'

// Public pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import CheckEmailPage from './pages/auth/CheckEmailPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

// Sections: each file lists all the pages of one section (NFR-07)
import DormitoryRoutes from './routes/DormitoryRoutes'
import StudentLifeRoutes from './routes/StudentLifeRoutes'
import ScholarshipRoutes from './routes/ScholarshipRoutes'
import InstructionRoutes from './routes/InstructionRoutes'
import AdminRoutes from './routes/AdminRoutes'

// Single pages for logged-in users
import ProfilePage from './pages/ProfilePage'
import WelcomePhotoPage from './pages/auth/WelcomePhotoPage'
import NotFoundPage from './pages/NotFoundPage'

// The section's address was /instructions until 27 Dec: old links and bookmarks still work
function OldInstructionsLink() {
  const { pathname, search } = useLocation()
  return <Navigate to={pathname.replace('/instructions', '/tutoring') + search} replace />
}

export default function App() {
  return (
    <>
      <AnimatedBackground />
      {/* UI-02: a column at least as tall as the window. main grows to fill it, so the footer
          sits at the bottom of the window even on a short page. */}
      <div className="d-flex flex-column min-vh-100">
        <Navbar />
        <ScrollToTop />
        <main className="flex-grow-1">
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/check-email" element={<CheckEmailPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Sections: one line each; "/*" sends every address of the section to its routes file.
                Logged out, section="…" shows that section's intro page instead (AUTH-07) */}
            <Route path="/dormitories/*" element={<ProtectedRoute section="dormitories"><DormitoryRoutes /></ProtectedRoute>} />
            <Route path="/student-life/*" element={<ProtectedRoute section="student-life"><StudentLifeRoutes /></ProtectedRoute>} />
            <Route path="/scholarships/*" element={<ProtectedRoute section="scholarships"><ScholarshipRoutes /></ProtectedRoute>} />
            <Route path="/tutoring/*" element={<ProtectedRoute section="instructions"><InstructionRoutes /></ProtectedRoute>} />
            <Route path="/instructions/*" element={<OldInstructionsLink />} />
            <Route path="/admin/*" element={<ProtectedRoute adminOnly><AdminRoutes /></ProtectedRoute>} />

            {/* Appointments are tabs of Instructions now; old links to them still work */}
            <Route path="/appointments" element={<Navigate to="/tutoring?tab=upcoming" replace />} />

            {/* Profile */}
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/welcome/photo" element={<ProtectedRoute><WelcomePhotoPage /></ProtectedRoute>} />

            {/* Anything else */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </>
  )
}
