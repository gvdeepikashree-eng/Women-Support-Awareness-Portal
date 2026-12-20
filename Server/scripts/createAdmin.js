import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import Admin from '../src/models/Admin.js'

dotenv.config()
async function main() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env')
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env')
  if (ADMIN_PASSWORD.length < 12) throw new Error('Use an admin password with at least 12 characters')
  await mongoose.connect(process.env.MONGO_URI)
  const existing = await Admin.findOne({ email: ADMIN_EMAIL.toLowerCase() })
  if (existing) {
    console.log('Admin already exists. No changes made.')
  } else {
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 12)
    await Admin.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: hashed })
    console.log('Admin created successfully.')
  }
  await mongoose.disconnect()
}
main().catch(async error => { console.error(error.message); await mongoose.disconnect().catch(()=>{}); process.exit(1) })
