const router = require('express').Router();
const controller = require('../controllers/requestController');
const { protect, adminOnly } = require('../middleware/auth');
const { objectId } = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
router.use(protect); router.post('/', asyncHandler(controller.createRequest)); router.get('/my', asyncHandler(controller.myRequests));
router.delete('/:id', objectId(), asyncHandler(controller.cancelRequest)); router.get('/', adminOnly, asyncHandler(controller.allRequests)); router.put('/:id', adminOnly, objectId(), asyncHandler(controller.updateRequest)); router.patch('/:id/return', adminOnly, objectId(), asyncHandler(controller.returnRequest));
module.exports = router;
