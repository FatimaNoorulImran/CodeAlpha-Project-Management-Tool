const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const { getNotifications, markRead, markAllRead } = require('../controllers/notificationsController');

router.use(authenticate);

router.get('/', getNotifications);
router.patch('/:id/read', markRead);
router.post('/read-all', markAllRead);

module.exports = router;
