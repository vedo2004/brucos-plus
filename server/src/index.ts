import 'dotenv/config'
import express from 'express'
import { PORT } from './config'
import { errorHandler, notFound } from './middleware/errors'
import healthRoutes from './routes/health'

const app = express()

app.use(express.json())

app.use('/api/health', healthRoutes)
app.use('/api', notFound)
app.use(errorHandler)


app.listen(PORT, () => {
  console.log(`Brucos+ server running on http://localhost:${PORT}`)
})