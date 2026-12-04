import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/public/HomePage.jsx'
import NotFoundPage from './pages/public/NotFoundPage.jsx'
import ComingSoonPage from './pages/public/ComingSoonPage.jsx'

// All routes from docs/requirements.md §10.
// Replace a ComingSoonPage with the real page component when you build it.
export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<ComingSoonPage title="Log in" reqIds="AUTH-05" />} />
          <Route path="/register" element={<ComingSoonPage title="Register" reqIds="AUTH-01–03" />} />
          <Route path="/check-email" element={<ComingSoonPage title="Check your inbox" reqIds="AUTH-10" />} />
          <Route path="/verify-email" element={<ComingSoonPage title="Verify email" reqIds="AUTH-10" />} />
          <Route path="/forgot-password" element={<ComingSoonPage title="Forgot password" reqIds="AUTH-12" />} />
          <Route path="/reset-password" element={<ComingSoonPage title="Reset password" reqIds="AUTH-13" />} />

          {/* Logged in */}
          <Route path="/dormitories" element={<ProtectedRoute><ComingSoonPage title="Dormitories" reqIds="DORM-01" /></ProtectedRoute>} />
          <Route path="/dormitories/:id" element={<ProtectedRoute><ComingSoonPage title="Dormitory" reqIds="DORM-02" /></ProtectedRoute>} />
          <Route path="/student-life" element={<ProtectedRoute><ComingSoonPage title="Student life" reqIds="LIFE-01" /></ProtectedRoute>} />
          <Route path="/student-life/:id" element={<ProtectedRoute><ComingSoonPage title="Guide" reqIds="LIFE-02" /></ProtectedRoute>} />
          <Route path="/scholarships" element={<ProtectedRoute><ComingSoonPage title="Scholarships" reqIds="SCH-01" /></ProtectedRoute>} />
          <Route path="/scholarships/:id" element={<ProtectedRoute><ComingSoonPage title="Scholarship" reqIds="SCH-03" /></ProtectedRoute>} />
          <Route path="/instructions" element={<ProtectedRoute><ComingSoonPage title="Instructions" reqIds="INS-03" /></ProtectedRoute>} />
          <Route path="/instructions/new" element={<ProtectedRoute><ComingSoonPage title="New post" reqIds="INS-01" /></ProtectedRoute>} />
          <Route path="/instructions/:id" element={<ProtectedRoute><ComingSoonPage title="Post" reqIds="INS-05" /></ProtectedRoute>} />
          <Route path="/instructions/:id/edit" element={<ProtectedRoute><ComingSoonPage title="Edit post" reqIds="INS-02" /></ProtectedRoute>} />
          <Route path="/instructions/:id/book" element={<ProtectedRoute><ComingSoonPage title="Book appointment" reqIds="INS-06" /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute><ComingSoonPage title="Appointments" reqIds="INS-07, INS-09" /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ComingSoonPage title="Profile" reqIds="AUTH-08, AUTH-09" /></ProtectedRoute>} />
          <Route path="/welcome/photo" element={<ProtectedRoute><ComingSoonPage title="Add a profile picture" reqIds="AUTH-04" /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute adminOnly><ComingSoonPage title="Admin" reqIds="ADM-02" /></ProtectedRoute>} />
          <Route path="/admin/dormitories" element={<ProtectedRoute adminOnly><ComingSoonPage title="Manage dormitories" reqIds="ADM-03" /></ProtectedRoute>} />
          <Route path="/admin/guides" element={<ProtectedRoute adminOnly><ComingSoonPage title="Manage guides" reqIds="ADM-04" /></ProtectedRoute>} />
          <Route path="/admin/scholarships" element={<ProtectedRoute adminOnly><ComingSoonPage title="Manage scholarships" reqIds="ADM-05" /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute adminOnly><ComingSoonPage title="Manage users" reqIds="ADM-06" /></ProtectedRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="container py-4 mt-5 border-top small text-muted">
        Brucos+ · Map style: &lt;style name&gt; by &lt;author&gt;, Snazzy Maps
      </footer>
    </>
  )
}
