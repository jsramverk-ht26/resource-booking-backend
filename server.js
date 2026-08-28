import { createServer } from 'node:http'
import express from 'express'
import { Server as SocketServer } from 'socket.io'

import { connectDB } from './config/db.js'
import { PORT, CORS_ORIGIN } from './config/env.js'
import authRoutes from './routes/auth.js'
import resourceRoutes from './routes/resources.js'
import bookingRoutes from './routes/bookings.js'
import commentRoutes from './routes/comments.js'
import { registerBookingSocket } from './socket/bookings.js'

const app = express()

app.use((req, res, next) => {
  const allowed = CORS_ORIGIN.split(',').map(o => o.trim())
  const origin = req.headers.origin
  if (!origin || allowed.includes(origin) || allowed.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization')
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

app.use(express.json())

const httpServer = createServer(app)

const io = new SocketServer(httpServer, {
  cors: {
    origin: CORS_ORIGIN.split(',').map(o => o.trim()),
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

registerBookingSocket(io)

app.use((req, _res, next) => {
  req.io = io
  next()
})

app.use('/api/auth', authRoutes)
app.use('/api/resources', resourceRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/bookings', commentRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use((_req, res) => res.status(404).json({ error: 'Not found' }))

app.use((err, _req, res, _next) => {
  console.error('[Error]', err)
  res.status(500).json({ error: 'Internal server error' })
})

await connectDB()

httpServer.listen(PORT, () => {
  console.log(`resource-booking server running on http://localhost:${PORT}`)
})
