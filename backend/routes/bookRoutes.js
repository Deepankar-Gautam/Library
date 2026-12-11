const router = require('express').Router();
const controller = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/auth');
const { objectId } = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
router.use(protect); router.get('/categories', asyncHandler(controller.categories)); router.get('/', asyncHandler(controller.listBooks)); router.get('/:id', objectId(), asyncHandler(controller.getBook));
router.post('/', adminOnly, asyncHandler(controller.createBook)); router.put('/:id', adminOnly, objectId(), asyncHandler(controller.updateBook)); router.delete('/:id', adminOnly, objectId(), asyncHandler(controller.deleteBook));
router.patch('/:id/copies', adminOnly, objectId(), asyncHandler(controller.updateCopies));
module.exports = router;
