const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const { getProjects, getProject, createProject, updateProject, deleteProject } = require('../controllers/projectsController');

router.use(authenticate);

router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', createProject);
router.patch('/:id', updateProject);
router.delete('/:id', deleteProject);

module.exports = router;
