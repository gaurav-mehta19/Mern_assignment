const express = require('express');
const router = express.Router();
const controller = require('../controllers/task.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createTaskValidator, updateTaskValidator } = require('../validators/task.validator');

router.get('/', verifyToken, controller.getAllTasks);
router.post('/', verifyToken, createTaskValidator, validate, controller.createTask);
router.get('/:id', verifyToken, controller.getTaskById);
router.put('/:id', verifyToken, updateTaskValidator, validate, controller.updateTask);
router.delete('/:id', verifyToken, controller.deleteTask);

module.exports = router;
