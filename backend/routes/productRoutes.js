const express = require('express');
const multer = require('multer');
const path = require('path');
const validate = require('../middleware/validate');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { productRules, listProducts, suggestions, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '-')}`)
});
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 } });

const router = express.Router();

router.get('/', listProducts);
router.get('/suggestions', suggestions);
router.post('/upload/image', protect, adminOnly, upload.single('image'), (req, res) => {
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});
router.get('/:id', getProduct);
router.post('/', protect, adminOnly, productRules, validate, createProduct);
router.put('/:id', protect, adminOnly, productRules, validate, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
