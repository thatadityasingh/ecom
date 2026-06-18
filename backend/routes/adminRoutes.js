const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { dashboard, listUsers, updateUser, deleteUser } = require('../controllers/adminController');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/dashboard', dashboard);
router.get('/users', listUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

module.exports = router;
