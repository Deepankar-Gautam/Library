const router = require('express').Router();
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
router.post('/register', asyncHandler(register)); router.post('/login', asyncHandler(login)); router.get('/me', protect, asyncHandler(me));
module.exports = router;
