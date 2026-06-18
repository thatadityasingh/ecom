const express = require('express');
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { createReview, listReviews, updateReview, deleteReview } = require('../controllers/reviewController');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '-')}`)
});
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 } });

const router = express.Router();

router.post('/upload/image', protect, upload.single('image'), (req, res) => {
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});
router.post('/', protect, createReview);
router.get('/:productId', listReviews);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
