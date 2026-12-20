import mongoose from 'mongoose'
const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['Rights', 'Scheme', 'Helpline', 'Organization'] },
  description: { type: String, required: true, minlength: 20, trim: true },
  contactNumber: { type: String, trim: true, default: '' },
  website: { type: String, trim: true, default: '' },
  dateAdded: { type: Date, default: Date.now }
})
export default mongoose.model('Resource', resourceSchema)
