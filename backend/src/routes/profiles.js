const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const { getProfile, updateProfile } = require('../controllers/profilesController');

router.use(authenticate);

router.get('/me', getProfile);
router.patch('/me', updateProfile);

module.exports = router;
