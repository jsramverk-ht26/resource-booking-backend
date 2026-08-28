import { ObjectId } from 'mongodb'
import { getDB } from '../config/db.js'
import { findConflicts } from '../domain/overlap.js'
import { canCancelBooking } from '../domain/policy.js'

export async function listBookings(req, res) {
  const db = getDB()
  const query = req.user.role === 'admin' ? {} : { bookedBy: req.user._id }
  const bookings = await db.collection('bookings').find(query).sort({ startsAt: 1 }).toArray()
  res.json(bookings)
}

export async function createBooking(req, res) {
  const { resourceId, startsAt, endsAt } = req.body
  if (!resourceId || !startsAt || !endsAt) {
    return res.status(400).json({ error: 'resourceId, startsAt and endsAt required' })
  }

  const start = new Date(startsAt)
  const end = new Date(endsAt)
  if (isNaN(start) || isNaN(end) || start >= end) {
    return res.status(400).json({ error: 'Invalid time range' })
  }

  const conflicts = await findConflicts(resourceId, start, end)
  if (conflicts.length > 0) {
    return res.status(409).json({ error: 'Time slot already booked', conflicts })
  }

  const db = getDB()
  const result = await db.collection('bookings').insertOne({
    resourceId: new ObjectId(resourceId),
    bookedBy: req.user._id,
    startsAt: start,
    endsAt: end,
    status: 'confirmed',
    createdAt: new Date(),
  })

  const booking = await db.collection('bookings').findOne({ _id: result.insertedId })

  req.io.emit('booking:updated', {
    resourceId,
    date: start.toISOString().slice(0, 10),
  })

  res.status(201).json(booking)
}

export async function cancelBooking(req, res) {
  const db = getDB()
  let id
  try { id = new ObjectId(req.params.id) } catch { return res.status(400).json({ error: 'Invalid id' }) }

  const booking = await db.collection('bookings').findOne({ _id: id })
  if (!booking) return res.status(404).json({ error: 'Not found' })
  if (!canCancelBooking(req.user, booking)) {
    return res.status(403).json({ error: 'Not allowed' })
  }

  await db.collection('bookings').updateOne({ _id: id }, { $set: { status: 'cancelled' } })

  req.io.emit('booking:updated', {
    resourceId: booking.resourceId.toString(),
    date: booking.startsAt.toISOString().slice(0, 10),
  })

  res.json({ message: 'Booking cancelled' })
}
