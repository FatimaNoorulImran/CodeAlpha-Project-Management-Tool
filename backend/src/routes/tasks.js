const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/tasksController');

router.use(authenticate);

// Project-scoped list & create: GET /api/tasks?projectId=xxx  POST /api/tasks?projectId=xxx
router.get('/', (req, res) => {
  req.params.projectId = req.query.projectId;
  getTasks(req, res);
});
router.post('/', (req, res) => {
  req.params.projectId = req.query.projectId;
  createTask(req, res);
});

// Individual task operations
router.get('/:id', getTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
