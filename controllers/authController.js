import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDB } from '../config/db.js'
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js'

export async function register(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' })
  }
  const db = getDB()
  const existing = await db.collection('users').findOne({ email })
  if (existing) return res.status(409).json({ error: 'Email already in use' })

  const passwordHash = await bcrypt.hash(password, 10)
  const result = await db.collection('users').insertOne({
    email,
    passwordHash,
    role: 'student',
    createdAt: new Date(),
  })

  const token = jwt.sign({ userId: result.insertedId.toString() }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  res.status(201).json({ token, user: { _id: result.insertedId, email, role: 'student' } })
}

export async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' })
  }
  const db = getDB()
  const user = await db.collection('users').findOne({ email })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' })

  const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  res.json({ token, user: { _id: user._id, email: user.email, role: user.role } })
}
