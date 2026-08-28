import { ObjectId } from 'mongodb'
import { getDB } from '../config/db.js'

export async function listResources(req, res) {
  const db = getDB()
  const resources = await db.collection('resources').find({ active: true }).toArray()
  res.json(resources)
}

export async function getResource(req, res) {
  const db = getDB()
  let id
  try { id = new ObjectId(req.params.id) } catch { return res.status(400).json({ error: 'Invalid id' }) }
  const resource = await db.collection('resources').findOne({ _id: id })
  if (!resource) return res.status(404).json({ error: 'Not found' })
  res.json(resource)
}

export async function createResource(req, res) {
  const { name, type, description } = req.body
  if (!name || !type) return res.status(400).json({ error: 'Name and type required' })
  const db = getDB()
  const result = await db.collection('resources').insertOne({
    name, type, description: description || '', active: true, createdAt: new Date(),
  })
  res.status(201).json({ _id: result.insertedId, name, type, description, active: true })
}

export async function getResourceAvailability(req, res) {
  const { date } = req.query
  if (!date) return res.status(400).json({ error: 'date query param required (YYYY-MM-DD)' })

  const { getAvailability } = await import('../domain/availability.js')
  const slots = await getAvailability(req.params.id, date)
  res.json(slots)
}
