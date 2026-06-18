const Review = require('../models/Review');
const Product = require('../models/Product');

const refreshRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', rating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const data = stats[0] || { rating: 0, count: 0 };
  await Product.findByIdAndUpdate(productId, { rating: Number(data.rating.toFixed(1)), numReviews: data.count });
};

const createReview = async (req, res, next) => {
  try {
    const review = await Review.create({ user: req.user._id, product: req.body.productId, rating: req.body.rating, review: req.body.review, images: req.body.images || [] });
    await refreshRating(review.product);
    res.status(201).json({ review });
  } catch (error) {
    next(error);
  }
};

const listReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).populate('user', 'name').sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    await refreshRating(review.product);
    res.json({ review });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    await refreshRating(review.product);
    res.json({ message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReview, listReviews, updateReview, deleteReview };
