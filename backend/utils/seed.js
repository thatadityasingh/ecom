const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

const products = [
  {
    name: 'AeroRun Performance Shoes',
    slug: 'aerorun-performance-shoes',
    description: 'Lightweight running shoes with responsive cushioning and breathable mesh.',
    category: 'Footwear',
    subcategory: 'Running',
    brand: 'Nike',
    price: 8999,
    discountPrice: 6999,
    stock: 42,
    sku: 'SHOE-AERO-001',
    thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', alt: 'Red running shoes' }],
    specifications: { material: 'Mesh', warranty: '6 months', color: 'Red' },
    features: ['Responsive foam', 'Breathable upper', 'Durable outsole'],
    tags: ['shoes', 'running', 'fitness'],
    sales: 128
  },
  {
    name: 'PulsePro Smart Watch',
    slug: 'pulsepro-smart-watch',
    description: 'AMOLED smartwatch with health tracking, GPS, calls, and 7-day battery life.',
    category: 'Electronics',
    subcategory: 'Wearables',
    brand: 'Samsung',
    price: 15999,
    discountPrice: 12999,
    stock: 25,
    sku: 'WATCH-PULSE-002',
    thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', alt: 'Smart watch' }],
    specifications: { display: 'AMOLED', battery: '7 days', connectivity: 'Bluetooth' },
    features: ['GPS', 'Heart-rate monitor', 'Sleep tracking'],
    tags: ['watch', 'smartwatch', 'fitness'],
    sales: 89
  },
  {
    name: 'UrbanFlex Backpack',
    slug: 'urbanflex-backpack',
    description: 'Water-resistant laptop backpack with ergonomic straps and smart organization.',
    category: 'Bags',
    subcategory: 'Backpacks',
    brand: 'Wildcraft',
    price: 3499,
    discountPrice: 2499,
    stock: 60,
    sku: 'BAG-URBAN-003',
    thumbnail: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80', alt: 'Backpack' }],
    specifications: { capacity: '28L', material: 'Polyester', laptop: '15 inch' },
    features: ['Water resistant', 'Laptop sleeve', 'Organizer pockets'],
    tags: ['bag', 'travel', 'office'],
    sales: 210
  },
  {
    name: 'SoundCore Wireless Headphones',
    slug: 'soundcore-wireless-headphones',
    description: 'Noise-cancelling over-ear headphones with deep bass and 40-hour battery.',
    category: 'Electronics',
    subcategory: 'Audio',
    brand: 'Sony',
    price: 11999,
    discountPrice: 9499,
    stock: 18,
    sku: 'AUDIO-SOUND-004',
    thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', alt: 'Headphones' }],
    specifications: { battery: '40 hours', charging: 'USB-C', driver: '40mm' },
    features: ['ANC', 'Fast charge', 'Foldable design'],
    tags: ['headphones', 'audio', 'music'],
    sales: 156
  },
  {
    name: 'PureCotton Everyday Tee',
    slug: 'purecotton-everyday-tee',
    description: 'Premium cotton t-shirt with a relaxed fit for everyday comfort.',
    category: 'Fashion',
    subcategory: 'T-Shirts',
    brand: 'H&M',
    price: 1299,
    discountPrice: 899,
    stock: 120,
    sku: 'TEE-COTTON-005',
    thumbnail: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', alt: 'T-shirt' }],
    specifications: { fabric: 'Cotton', fit: 'Regular', care: 'Machine wash' },
    features: ['Soft touch', 'Durable stitching', 'Breathable'],
    tags: ['fashion', 'tee', 'cotton'],
    sales: 331
  },
  {
    name: 'BrewMate Coffee Maker',
    slug: 'brewmate-coffee-maker',
    description: 'Compact drip coffee maker with programmable timer and reusable filter.',
    category: 'Home',
    subcategory: 'Kitchen',
    brand: 'Philips',
    price: 4999,
    discountPrice: 3999,
    stock: 33,
    sku: 'HOME-BREW-006',
    thumbnail: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80', alt: 'Coffee maker' }],
    specifications: { capacity: '1.2L', filter: 'Reusable', power: '900W' },
    features: ['Programmable timer', 'Auto shut-off', 'Compact body'],
    tags: ['coffee', 'kitchen', 'home'],
    sales: 74
  }
];

const run = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required for seeding');
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany(), Product.deleteMany(), Review.deleteMany(), Cart.deleteMany(), Order.deleteMany()]);

  const [admin, user] = await User.create([
    { name: 'ShopSphere Admin', email: 'admin@shopsphere.dev', phone: '9999999999', password: 'Admin@12345', role: 'admin' },
    { name: 'Demo User', email: 'user@shopsphere.dev', phone: '8888888888', password: 'User@12345', role: 'user' }
  ]);
  const createdProducts = await Product.create(products);
  await Review.create([
    { user: user._id, product: createdProducts[0]._id, rating: 5, review: 'Excellent comfort and grip for daily runs.' },
    { user: admin._id, product: createdProducts[1]._id, rating: 4, review: 'Great display and battery life.' }
  ]);

  console.log(`Seeded ${createdProducts.length} products, admin ${admin.email}, user ${user.email}`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
