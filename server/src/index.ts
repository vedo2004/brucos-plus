import 'dotenv/config'
import express from 'express'
import { PORT } from './config'
import { errorHandler, notFound } from './middleware/errors'
import healthRoutes from './routes/health'
import universityRoutes from './routes/universities'
import authRoutes from './routes/auth'

const app = express()

app.use(express.json())

// Routes used in app
app.use('/api/health', healthRoutes)
app.use('/api/universities', universityRoutes)
app.use('/api/auth', authRoutes)

app.use('/api', notFound)
app.use(errorHandler)


app.listen(PORT, () => {
  console.log(`Brucos+ server running on http://localhost:${PORT}`)
})