const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const { getMembers, addMember, updateMemberRole, removeMember } = require('../controllers/membersController');

router.use(authenticate);

router.get('/:projectId', getMembers);
router.post('/:projectId', addMember);
router.patch('/:projectId/:memberId', updateMemberRole);
router.delete('/:projectId/:memberId', removeMember);

module.exports = router;
