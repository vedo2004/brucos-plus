import 'dotenv/config'
import express from 'express'
import { PORT } from './config'
import { errorHandler, notFound } from './middleware/errors'
import healthRoutes from './routes/health'

const app = express()

app.use(express.json())


/* TEST ROUTES
app.get('/api/hello', (_req, res) => {
  res.json({ message: 'Hello from the Brucos+ server!' })
})

app.get('/api/hello/:name', (_req, res) => {
    res.json({message: 'Hello, ${req.params.name}!'})
}
)
*/

/* TEST FOR ERROR HANDLER MIDDLEWARE
app.get('/api/broken', () => {
  throw new HttpError(418, 'I am a teapot')
})

app.get('/api/crash', () => {
  throw new Error('Something broke inside the code')
})
*/

app.use('/api/health', healthRoutes)
app.use('/api', notFound)
app.use(errorHandler)


app.listen(PORT, () => {
  console.log(`Brucos+ server running on http://localhost:${PORT}`)
})