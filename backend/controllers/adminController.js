const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const dashboard = async (_req, res, next) => {
  try {
    const [totalUsers, totalProducts, totalOrders, revenueAgg, recentOrders, lowStock] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, revenue: { $sum: '$totalAmount' } } }]),
      Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name email'),
      Product.find({ stock: { $lte: 5 }, isActive: true }).select('name stock sku').limit(10)
    ]);
    res.json({
      metrics: { totalUsers, totalProducts, totalOrders, revenue: revenueAgg[0]?.revenue || 0 },
      recentOrders,
      lowStock
    });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const query = req.query.search ? { $or: [{ name: new RegExp(req.query.search, 'i') }, { email: new RegExp(req.query.search, 'i') }] } : {};
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { dashboard, listUsers, updateUser, deleteUser };
