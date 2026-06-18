const mongoose = require('mongoose');

const orderProductSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  thumbnail: String,
  price: Number,
  quantity: Number
}, { _id: false });

const shippingAddressSchema = new mongoose.Schema({
  fullName: String,
  phone: String,
  email: String,
  address: String,
  city: String,
  state: String,
  country: String,
  pincode: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [orderProductSchema],
  totalAmount: { type: Number, required: true },
  shippingAddress: shippingAddressSchema,
  paymentMethod: { type: String, enum: ['COD', 'UPI', 'Credit Card', 'Debit Card'], required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed', 'Refunded'], default: 'Pending' },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered', 'Cancelled', 'Returned'],
    default: 'Pending'
  },
  trackingNumber: { type: String, required: true },
  estimatedDeliveryDate: Date
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
