import { MongoClient } from 'mongodb'
import { MONGODB_URI, DB_NAME } from './env.js'

let client
let db

export async function connectDB(uri = MONGODB_URI, dbName = DB_NAME) {
  client = new MongoClient(uri)
  await client.connect()
  db = client.db(dbName)
  return db
}

export function getDB() {
  if (!db) throw new Error('Database not connected')
  return db
}

export async function closeDB() {
  if (client) await client.close()
}
