const express = require('express');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const { registerRules, loginRules, register, login, logout, profile, updateProfile, changePassword } = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', logout);
router.get('/profile', protect, profile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);

module.exports = router;
