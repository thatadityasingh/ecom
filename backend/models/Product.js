const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  description: { type: String, required: true },
  category: { type: String, required: true, index: true },
  subcategory: { type: String, default: '' },
  brand: { type: String, required: true, index: true },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  sku: { type: String, required: true, unique: true },
  images: [{ url: String, alt: String }],
  thumbnail: { type: String, required: true },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0 },
  specifications: { type: Map, of: String },
  features: [String],
  tags: [{ type: String, index: true }],
  sales: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

productSchema.index({ name: 'text', category: 'text', brand: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
