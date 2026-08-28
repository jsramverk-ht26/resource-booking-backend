import { MongoMemoryServer } from 'mongodb-memory-server'
import { connectDB, closeDB } from '../../config/db.js'

let mongod

export async function startTestDB() {
  mongod = await MongoMemoryServer.create()
  const uri = mongod.getUri()
  return connectDB(uri, 'test_db')
}

export async function stopTestDB() {
  await closeDB()
  await mongod?.stop()
}
