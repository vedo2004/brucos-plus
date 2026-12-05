import { Route, Routes } from 'react-router'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import ComingSoonPage from './pages/ComingSoonPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<ComingSoonPage title="Log in" reqIds="AUTH-05" />} />
          <Route path="/register" element={<ComingSoonPage title="Register" reqIds="AUTH-01" />} />
          <Route path="/check-email" element={<ComingSoonPage title="Check your inbox" reqIds="AUTH-10" />} />
          <Route path="/verify-email" element={<ComingSoonPage title="Verify email" reqIds="AUTH-10" />} />
          <Route path="/forgot-password" element={<ComingSoonPage title="Forgot password" reqIds="AUTH-12" />} />
          <Route path="/reset-password" element={<ComingSoonPage title="Reset password" reqIds="AUTH-13" />} />

          {/* Dormitories */}
          <Route path="/dormitories" element={<ComingSoonPage title="Dormitories" reqIds="DORM-01" />} />
          <Route path="/dormitories/:id" element={<ComingSoonPage title="Dormitory details" reqIds="DORM-02" />} />

          {/* Student life */}
          <Route path="/student-life" element={<ComingSoonPage title="Student life" reqIds="LIFE-01" />} />
          <Route path="/student-life/:id" element={<ComingSoonPage title="Guide" reqIds="LIFE-02" />} />

          {/* Scholarships */}
          <Route path="/scholarships" element={<ComingSoonPage title="Scholarships" reqIds="SCH-01" />} />
          <Route path="/scholarships/:id" element={<ComingSoonPage title="Scholarship details" reqIds="SCH-03" />} />

          {/* Instructions */}
          <Route path="/instructions" element={<ComingSoonPage title="Instructions" reqIds="INS-03" />} />
          <Route path="/instructions/new" element={<ComingSoonPage title="New post" reqIds="INS-01" />} />
          <Route path="/instructions/:id" element={<ComingSoonPage title="Post details" reqIds="INS-05" />} />
          <Route path="/instructions/:id/edit" element={<ComingSoonPage title="Edit post" reqIds="INS-02" />} />
          <Route path="/instructions/:id/book" element={<ComingSoonPage title="Book appointment" reqIds="INS-06" />} />

          {/* Appointments and profile */}
          <Route path="/appointments" element={<ComingSoonPage title="Appointments" reqIds="INS-07, INS-09" />} />
          <Route path="/profile" element={<ComingSoonPage title="Profile" reqIds="AUTH-08" />} />
          <Route path="/welcome/photo" element={<ComingSoonPage title="Add a profile picture" reqIds="AUTH-04" />} />

          {/* Admin */}
          <Route path="/admin" element={<ComingSoonPage title="Admin" reqIds="ADM-02" />} />
          <Route path="/admin/dormitories" element={<ComingSoonPage title="Manage dormitories" reqIds="ADM-03" />} />
          <Route path="/admin/guides" element={<ComingSoonPage title="Manage guides" reqIds="ADM-04" />} />
          <Route path="/admin/scholarships" element={<ComingSoonPage title="Manage scholarships" reqIds="ADM-05" />} />
          <Route path="/admin/users" element={<ComingSoonPage title="Manage users" reqIds="ADM-06" />} />

          {/* Anything else */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}