import { ObjectId } from 'mongodb'
import { getDB } from '../config/db.js'

export async function listComments(req, res) {
  const db = getDB()
  let bookingId
  try { bookingId = new ObjectId(req.params.bookingId) } catch { return res.status(400).json({ error: 'Invalid id' }) }
  const comments = await db.collection('comments').find({ bookingId }).sort({ createdAt: 1 }).toArray()
  res.json(comments)
}

export async function createComment(req, res) {
  const { text } = req.body
  if (!text?.trim()) return res.status(400).json({ error: 'Text required' })

  let bookingId
  try { bookingId = new ObjectId(req.params.bookingId) } catch { return res.status(400).json({ error: 'Invalid id' }) }

  const db = getDB()
  const booking = await db.collection('bookings').findOne({ _id: bookingId })
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const result = await db.collection('comments').insertOne({
    bookingId,
    userId: req.user._id,
    userEmail: req.user.email,
    text: text.trim(),
    createdAt: new Date(),
  })

  const comment = await db.collection('comments').findOne({ _id: result.insertedId })

  req.io.emit('comment:added', { bookingId: bookingId.toString(), comment })

  res.status(201).json(comment)
}
