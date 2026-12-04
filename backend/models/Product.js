const mongoose = require('mongoose');

const ColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, index: true },
    slug: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    category: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    badge: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false },
    // Stored strictly as a Base64 Data URI string in MongoDB
    image: { type: String, required: true },
    sizes: { type: [String], default: ['One Size'] },
    colors: { type: [ColorSchema], default: [{ name: '18k Yellow Gold', hex: '#D4B06A' }] },
    material: { type: String, default: '', trim: true },
    origin: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    care: { type: String, default: '', trim: true },
    stock: { type: Number, default: 10, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);
