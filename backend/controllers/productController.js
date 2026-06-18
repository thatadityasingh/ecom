const { body } = require('express-validator');
const Product = require('../models/Product');

const productRules = [
  body('name').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('category').trim().notEmpty(),
  body('brand').trim().notEmpty(),
  body('price').isFloat({ min: 0 }),
  body('stock').isInt({ min: 0 })
];

const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const listProducts = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
    const skip = (page - 1) * limit;
    const query = { isActive: true };

    if (req.query.search) query.$text = { $search: req.query.search };
    if (req.query.category) query.category = req.query.category;
    if (req.query.brand) query.brand = req.query.brand;
    if (req.query.rating) query.rating = { $gte: Number(req.query.rating) };
    if (req.query.available === 'true') query.stock = { $gt: 0 };
    if (req.query.discounted === 'true') query.discountPrice = { $gt: 0 };
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popular: { sales: -1 },
      rated: { rating: -1 },
      newest: { createdAt: -1 },
      best_selling: { sales: -1 }
    };

    const [products, total] = await Promise.all([
      Product.find(query).sort(sortMap[req.query.sort] || { createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(query)
    ]);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

const suggestions = async (req, res, next) => {
  try {
    const search = req.query.q || '';
    const products = await Product.find({ name: new RegExp(search, 'i'), isActive: true }).select('name slug thumbnail brand').limit(8);
    res.json({ suggestions: products });
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }] });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const related = await Product.find({ category: product.category, _id: { $ne: product._id }, isActive: true }).limit(4);
    res.json({ product, related });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    payload.slug = payload.slug || slugify(payload.name);
    payload.sku = payload.sku || `SKU-${Date.now()}`;
    payload.thumbnail = payload.thumbnail || payload.images?.[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80';
    const product = await Product.create(payload);
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) payload.slug = slugify(payload.name);
    const product = await Product.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product archived' });
  } catch (error) {
    next(error);
  }
};

module.exports = { productRules, listProducts, suggestions, getProduct, createProduct, updateProduct, deleteProduct };
