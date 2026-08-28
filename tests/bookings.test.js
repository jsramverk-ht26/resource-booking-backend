import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import express from 'express'
import { Server as SocketServer } from 'socket.io'
import { createServer } from 'node:http'
import { startTestDB, stopTestDB } from './helpers/db.js'
import authRoutes from '../routes/auth.js'
import resourceRoutes from '../routes/resources.js'
import bookingRoutes from '../routes/bookings.js'
import commentRoutes from '../routes/comments.js'
import { getDB } from '../config/db.js'

let app, token, adminToken, resourceId

beforeAll(async () => {
  await startTestDB()

  const httpServer = createServer()
  const io = new SocketServer(httpServer)

  app = express()
  app.use(express.json())
  app.use((req, _res, next) => { req.io = io; next() })
  app.use('/api/auth', authRoutes)
  app.use('/api/resources', resourceRoutes)
  app.use('/api/bookings', bookingRoutes)
  app.use('/api/bookings', commentRoutes)

  const db = getDB()
  await db.collection('resources').insertOne({
    name: 'Proxmox Node 1', type: 'proxmox', description: 'Test node', active: true, createdAt: new Date(),
  })
  const resource = await db.collection('resources').findOne({ name: 'Proxmox Node 1' })
  resourceId = resource._id.toString()

  const reg = await request(app).post('/api/auth/register').send({ email: 'student@example.com', password: 'password123' })
  token = reg.body.token

  await db.collection('users').insertOne({
    email: 'admin@example.com', passwordHash: '$2a$10$fake', role: 'admin', createdAt: new Date(),
  })
  const adminLogin = await request(app).post('/api/auth/register').send({ email: 'admin2@example.com', password: 'password123' })
  adminToken = adminLogin.body.token
  await db.collection('users').updateOne({ email: 'admin2@example.com' }, { $set: { role: 'admin' } })
})

afterAll(stopTestDB)

beforeEach(async () => {
  const db = getDB()
  await db.collection('bookings').deleteMany({})
})

describe('POST /api/bookings', () => {
  it('creates a booking', async () => {
    const res = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId, startsAt: '2026-09-14T09:00:00Z', endsAt: '2026-09-14T10:00:00Z' })
    expect(res.status).toBe(201)
    expect(res.body.status).toBe('confirmed')
  })

  it('rejects overlapping booking', async () => {
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId, startsAt: '2026-09-14T09:00:00Z', endsAt: '2026-09-14T11:00:00Z' })
    const res = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId, startsAt: '2026-09-14T10:00:00Z', endsAt: '2026-09-14T12:00:00Z' })
    expect(res.status).toBe(409)
  })

  it('allows back-to-back bookings', async () => {
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId, startsAt: '2026-09-14T09:00:00Z', endsAt: '2026-09-14T10:00:00Z' })
    const res = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId, startsAt: '2026-09-14T10:00:00Z', endsAt: '2026-09-14T11:00:00Z' })
    expect(res.status).toBe(201)
  })

  it('requires auth', async () => {
    const res = await request(app).post('/api/bookings')
      .send({ resourceId, startsAt: '2026-09-14T09:00:00Z', endsAt: '2026-09-14T10:00:00Z' })
    expect(res.status).toBe(401)
  })
})

describe('DELETE /api/bookings/:id', () => {
  it('allows owner to cancel', async () => {
    const created = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId, startsAt: '2026-09-14T09:00:00Z', endsAt: '2026-09-14T10:00:00Z' })
    const res = await request(app).delete(`/api/bookings/${created.body._id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
  })
})
