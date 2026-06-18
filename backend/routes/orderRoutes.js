const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { createOrder, listOrders, getOrder, updateStatus, cancelOrder } = require('../controllers/orderController');

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/', listOrders);
router.get('/:id', getOrder);
router.put('/status', adminOnly, updateStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
