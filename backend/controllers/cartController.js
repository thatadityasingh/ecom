const Cart = require('../models/Cart');
const Product = require('../models/Product');

const calculateCart = async (cart) => {
  await cart.populate('products.product');
  cart.totalPrice = cart.products.reduce((sum, item) => {
    if (item.savedForLater || !item.product) return sum;
    return sum + (item.product.discountPrice || item.product.price) * item.quantity;
  }, 0);
  await cart.save();
  return cart;
};

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, products: [] });
    res.json({ cart: await calculateCart(cart) });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, products: [] });
    const item = cart.products.find((entry) => entry.product.toString() === productId);
    if (item) {
      item.quantity += Number(quantity);
      item.savedForLater = false;
    } else {
      cart.products.push({ product: productId, quantity });
    }
    res.status(201).json({ cart: await calculateCart(cart) });
  } catch (error) {
    next(error);
  }
};

const updateCart = async (req, res, next) => {
  try {
    const { productId, quantity, savedForLater } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    const item = cart.products.find((entry) => entry.product.toString() === productId);
    if (!item) return res.status(404).json({ message: 'Cart item not found' });
    if (quantity !== undefined) item.quantity = Math.max(Number(quantity), 1);
    if (savedForLater !== undefined) item.savedForLater = Boolean(savedForLater);
    res.json({ cart: await calculateCart(cart) });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const productId = req.body.productId || req.query.productId;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    cart.products = cart.products.filter((entry) => entry.product.toString() !== productId);
    res.json({ cart: await calculateCart(cart) });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate({ user: req.user._id }, { products: [], totalPrice: 0 }, { new: true, upsert: true });
    res.json({ cart });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCart, removeFromCart, clearCart };
