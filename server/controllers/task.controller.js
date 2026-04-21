const taskService = require('../services/task.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response.utils');

const getAllTasks = asyncHandler(async (req, res) => {
  const { page, limit, status, priority, search } = req.query;
  const result = await taskService.getAllTasks(req.user, { page, limit, status, priority, search });
  res.json(successResponse('Tasks fetched', result));
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  res.json(successResponse('Task fetched', task));
});

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user);
  res.status(201).json(successResponse('Task created', task));
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user);
  res.json(successResponse('Task updated', task));
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user);
  res.json(successResponse('Task deleted'));
});

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };
