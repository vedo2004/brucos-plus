import { Route, Routes } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import ComingSoonPage from "./pages/ComingSoonPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/auth/RegisterPage";
import CheckEmailPage from "./pages/auth/CheckEmailPage";
import LoginPage from "./pages/auth/LoginPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import AnimatedBackground from "./components/AnimatedBackground";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import StudentLifePage from "./pages/StudentLifePage";
import StudentGuideDetailPage from "./pages/StudentGuideDetailPage";
import ProfilePage from "./pages/ProfilePage";
import ScholarshipsPage from "./pages/ScholarshipsPage";
import ScholarshipDetailPage from "./pages/ScholarshipDetailPage";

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
          <Route
            path="/dormitories"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Dormitories" reqIds="DORM-01" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dormitories/:id"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Dormitory details" reqIds="DORM-02" />
              </ProtectedRoute>
            }
          />

          {/* Student life */}
          <Route
            path="/student-life"
            element={
              <ProtectedRoute>
                <StudentLifePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-life/:id"
            element={
              <ProtectedRoute>
                <StudentGuideDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Scholarships */}
          <Route
            path="/scholarships"
            element={
              <ProtectedRoute>
                <ScholarshipsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scholarships/:id"
            element={
              <ProtectedRoute>
                <ScholarshipDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Instructions */}
          <Route
            path="/instructions"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Instructions" reqIds="INS-03" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructions/new"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="New post" reqIds="INS-01" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructions/:id"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Post details" reqIds="INS-05" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructions/:id/edit"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Edit post" reqIds="INS-02" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructions/:id/book"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Book appointment" reqIds="INS-06" />
              </ProtectedRoute>
            }
          />

          {/* Appointments and profile */}
          <Route
            path="/appointments"
            element={
              <ProtectedRoute>
                <ComingSoonPage title="Appointments" reqIds="INS-07, INS-09" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/welcome/photo"
            element={
              <ProtectedRoute>
                <ComingSoonPage
                  title="Add a profile picture"
                  reqIds="AUTH-04"
                />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <ComingSoonPage title="Admin" reqIds="ADM-02" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dormitories"
            element={
              <ProtectedRoute adminOnly>
                <ComingSoonPage title="Manage dormitories" reqIds="ADM-03" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/guides"
            element={
              <ProtectedRoute adminOnly>
                <ComingSoonPage title="Manage guides" reqIds="ADM-04" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/scholarships"
            element={
              <ProtectedRoute adminOnly>
                <ComingSoonPage title="Manage scholarships" reqIds="ADM-05" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute adminOnly>
                <ComingSoonPage title="Manage users" reqIds="ADM-06" />
              </ProtectedRoute>
            }
          />

          {/* Anything else */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
