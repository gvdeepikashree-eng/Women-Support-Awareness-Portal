import { Router } from 'express'
import mongoose from 'mongoose'
import Resource from '../models/Resource.js'
import auth from '../middleware/auth.js'

const router = Router()
const validId = id => mongoose.Types.ObjectId.isValid(id)

router.get('/', async (req, res) => {
  try {
    const filter = {}
    if (req.query.category) filter.category = req.query.category
    if (req.query.search) filter.title = { $regex: String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
    res.json(await Resource.find(filter).sort({ dateAdded: -1 }))
  } catch { res.status(500).json({ message: 'Could not load resources' }) }
})
router.get('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid resource ID' })
  const item = await Resource.findById(req.params.id)
  if (!item) return res.status(404).json({ message: 'Resource not found' })
  res.json(item)
})
router.post('/', auth, async (req, res) => {
  try { const item = await Resource.create(req.body); res.status(201).json(item) }
  catch (error) { res.status(400).json({ message: error.message }) }
})
router.put('/:id', auth, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid resource ID' })
  try {
    const item = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!item) return res.status(404).json({ message: 'Resource not found' })
    res.json(item)
  } catch (error) { res.status(400).json({ message: error.message }) }
})
router.delete('/:id', auth, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid resource ID' })
  const item = await Resource.findByIdAndDelete(req.params.id)
  if (!item) return res.status(404).json({ message: 'Resource not found' })
  res.json({ message: 'Resource deleted' })
})
export default router
