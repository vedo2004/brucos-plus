import 'dotenv/config'
import express from 'express'
import { PORT } from './config'
import { errorHandler, notFound } from './middleware/errors'
import healthRoutes from './routes/health'
import universityRoutes from './routes/universities'
import authRoutes from './routes/auth'
import adminRoutes from './routes/admin'
import guideRoutes from './routes/guides'
import userRoutes from './routes/users'
import scholarshipRoutes from './routes/scholarships'

const app = express()

app.use(express.json())

// Routes used in app
//always put all used routes before the notFound and errorHandler middleware, otherwise they will not be reached
app.use('/api/health', healthRoutes)
app.use('/api/universities', universityRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/guides', guideRoutes)
app.use('/api/users', userRoutes)
app.use('/api/users', userRoutes)
app.use('/api/scholarships', scholarshipRoutes)

app.use('/api', notFound)
app.use(errorHandler)



app.listen(PORT, () => {
  console.log(`Brucoš+ server running on http://localhost:${PORT}`)
})
