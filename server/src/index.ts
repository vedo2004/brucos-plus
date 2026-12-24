import 'dotenv/config'
import express from 'express'
import { PORT, UPLOADS_DIR } from './config'
import { errorHandler, notFound } from './middleware/errors'
import healthRoutes from './routes/health'
import universityRoutes from './routes/universities'
import authRoutes from './routes/auth'
import adminRoutes from './routes/admin'
import guideRoutes from './routes/guides'
import userRoutes from './routes/users'
import scholarshipRoutes from './routes/scholarships'
import postRoutes from './routes/posts'
import dormitoryRoutes from './routes/dormitories'
import appointmentRoutes from './routes/appointments'
import instructorRoutes from './routes/instructors'
import holidayRoutes from './routes/holidays'

const app = express()

app.use(express.json())

// AUTH-04: uploaded pictures are plain files, e.g. GET /uploads/avatar-7-1765467000000.png
// sends server/uploads/avatar-7-1765467000000.png. Not under /api: an <img> loads it directly.
// Cached by the browser for a year without asking again: safe because a new or replaced
// picture always gets a new file name, so the file behind one URL never changes.
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1y', immutable: true }))

// Routes used in app
//always put all used routes before the notFound and errorHandler middleware, otherwise they will not be reached
app.use('/api/health', healthRoutes)
app.use('/api/universities', universityRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/guides', guideRoutes)
app.use('/api/users', userRoutes)
app.use('/api/scholarships', scholarshipRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/dormitories', dormitoryRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/instructors', instructorRoutes)
app.use('/api/holidays', holidayRoutes)

app.use('/api', notFound)
app.use(errorHandler)


app.listen(PORT, () => {
  console.log(`Brucoš+ server running on http://localhost:${PORT}`)
})
