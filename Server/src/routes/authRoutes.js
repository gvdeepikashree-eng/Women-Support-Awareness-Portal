import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'
import auth from '../middleware/auth.js'

const router = Router()
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const admin = await Admin.findOne({ email: String(email || '').toLowerCase() })
    if (!admin || !(await bcrypt.compare(password || '', admin.password)))
      return res.status(401).json({ message: 'Email or password is incorrect' })
    const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: '8h' })
    res.json({ token, admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } })
  } catch (error) { res.status(500).json({ message: 'Login failed' }) }
})
router.get('/me', auth, async (req, res) => {
  const admin = await Admin.findById(req.admin.id).select('-password')
  if (!admin) return res.status(404).json({ message: 'Admin not found' })
  res.json(admin)
})
export default router
