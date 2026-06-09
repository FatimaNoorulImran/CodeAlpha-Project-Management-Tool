const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const { getComments, createComment, updateComment, deleteComment } = require('../controllers/commentsController');

router.use(authenticate);

router.get('/task/:taskId', getComments);
router.post('/task/:taskId', createComment);
router.patch('/:id', updateComment);
router.delete('/:id', deleteComment);

module.exports = router;
