const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');

const statuses = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered', 'Cancelled', 'Returned'];

const createOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('products.product');
    const activeItems = cart?.products.filter((item) => !item.savedForLater && item.product) || [];
    if (!activeItems.length) return res.status(400).json({ message: 'Cart is empty' });

    const products = activeItems.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      thumbnail: item.product.thumbnail,
      price: item.product.discountPrice || item.product.price,
      quantity: item.quantity
    }));

    for (const item of activeItems) {
      if (item.product.stock < item.quantity) return res.status(400).json({ message: `${item.product.name} is out of stock` });
    }

    const subtotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.18);
    const shipping = subtotal > 4999 ? 0 : 99;
    const totalAmount = subtotal + tax + shipping;

    const order = await Order.create({
      user: req.user._id,
      products,
      totalAmount,
      shippingAddress: req.body.shippingAddress,
      paymentMethod: req.body.paymentMethod || 'COD',
      paymentStatus: req.body.paymentMethod === 'COD' ? 'Pending' : 'Paid',
      trackingNumber: `SS-${Date.now()}`,
      estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    });

    await Promise.all(activeItems.map((item) => Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity, sales: item.quantity } })));
    cart.products = cart.products.filter((item) => item.savedForLater);
    cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
};

const listOrders = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user._id };
    const orders = await Order.find(query).sort({ createdAt: -1 }).populate('user', 'name email');
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    if (!statuses.includes(req.body.orderStatus)) return res.status(400).json({ message: 'Invalid status' });
    const order = await Order.findByIdAndUpdate(req.body.orderId || req.params.id, { orderStatus: req.body.orderStatus }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['Pending', 'Confirmed'].includes(order.orderStatus)) return res.status(400).json({ message: 'Order can no longer be cancelled' });
    order.orderStatus = 'Cancelled';
    await order.save();
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, listOrders, getOrder, updateStatus, cancelOrder };
