import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import healthRoutes from './routes/health.js'
import universityRoutes from './routes/universities.js'
import { errorHandler, notFound } from './middleware/errors.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// Profile pictures saved by multer are served from /uploads/<file> (AUTH-04)
app.use('/uploads', express.static(path.resolve('uploads')))

// Routes — one file per module, all under /api (docs/requirements.md §10)
app.use('/api/health', healthRoutes)
app.use('/api/universities', universityRoutes)
// app.use('/api/auth', authRoutes)          // AUTH-*
// app.use('/api/users', userRoutes)         // AUTH-04, 08, 09
// app.use('/api/dormitories', dormRoutes)   // DORM-*, ADM-03
// app.use('/api/guides', guideRoutes)       // LIFE-*, ADM-04
// app.use('/api/scholarships', schRoutes)   // SCH-*, ADM-05
// app.use('/api/posts', postRoutes)         // INS-01–06, 11
// app.use('/api/appointments', apptRoutes)  // INS-06–10, 12
// app.use('/api/admin', adminRoutes)        // ADM-06

app.use('/api', notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Brucos+ server running on http://localhost:${PORT}`)
})
