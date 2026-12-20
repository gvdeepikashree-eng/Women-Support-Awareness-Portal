
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './src/routes/authRoutes.js'
import resourceRoutes from './src/routes/resourceRoutes.js'

// Load environment variables from server/.env
dotenv.config()

// Check which database connection is loaded (without exposing secrets)
const mongoURI = process.env.MONGO_URI

if (!mongoURI) {
  console.error('ERROR: MONGO_URI is missing from your .env file')
  process.exit(1)
}

console.log(
  'Mongo URI loaded:',
  mongoURI.startsWith('mongodb+srv://') ? 'ATLAS' : 'LOCAL OR OTHER'
)

const app = express()

app.use(cors())
app.use(express.json())

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ message: 'API is running' })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/resources', resourceRoutes)

const PORT = process.env.PORT || 5000

// Connect to MongoDB and start server
mongoose.connect(mongoURI)
  .then(() => {
    console.log('Connected to MongoDB successfully!')

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  })
  .catch(error => {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  })
