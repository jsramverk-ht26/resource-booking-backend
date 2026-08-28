import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import express from 'express'
import { startTestDB, stopTestDB } from './helpers/db.js'
import authRoutes from '../routes/auth.js'

let app

beforeAll(async () => {
  await startTestDB()
  app = express()
  app.use(express.json())
  app.use('/api/auth', authRoutes)
})

afterAll(stopTestDB)

describe('POST /api/auth/register', () => {
  it('registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'test@example.com', password: 'password123' })
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('token')
    expect(res.body.user.email).toBe('test@example.com')
    expect(res.body.user.role).toBe('student')
  })

  it('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'test@example.com', password: 'password123' })
    expect(res.status).toBe(409)
  })

  it('rejects missing fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'only@example.com' })
    expect(res.status).toBe(400)
  })
})

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test@example.com', password: 'password123' })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('token')
  })

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test@example.com', password: 'wrong' })
    expect(res.status).toBe(401)
  })
})
