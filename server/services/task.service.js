const taskRepo = require('../repositories/task.repository');
const AppError = require('../utils/AppError');
const ROLES = require('../constants/roles');

const getAllTasks = async (requestingUser, filters) => {
  const sanitizedFilters = { ...filters };
  if (requestingUser.role === ROLES.USER) {
    sanitizedFilters.userId = requestingUser.id;
  }
  return taskRepo.findAllPaginated(sanitizedFilters);
};

const getTaskById = async (id, requestingUser) => {
  const task = await taskRepo.findById(id);
  if (!task) throw new AppError('Task not found', 404);
  if (
    requestingUser.role === ROLES.USER &&
    task.userId._id.toString() !== requestingUser.id
  ) {
    throw new AppError('Access denied', 403);
  }
  return task;
};

const createTask = async (data, requestingUser) => {
  const canAssign = requestingUser.role === ROLES.ADMIN || requestingUser.role === ROLES.MANAGER;
  const ownerId = canAssign && data.assignedUserId ? data.assignedUserId : requestingUser.id;
  const { assignedUserId, ...taskData } = data;
  return taskRepo.createTask({
    ...taskData,
    userId: ownerId,
    createdBy: requestingUser.id,
  });
};

const updateTask = async (id, data, requestingUser) => {
  const task = await taskRepo.findById(id);
  if (!task) throw new AppError('Task not found', 404);
  if (
    requestingUser.role === ROLES.USER &&
    task.userId._id.toString() !== requestingUser.id
  ) {
    throw new AppError('Access denied', 403);
  }
  // Only admin/manager can reassign a task to a different user
  const canReassign = requestingUser.role === ROLES.ADMIN || requestingUser.role === ROLES.MANAGER;
  if (data.userId && !canReassign) {
    delete data.userId;
  }
  return taskRepo.updateById(id, { ...data, updatedBy: requestingUser.id });
};

const deleteTask = async (id, requestingUser) => {
  const task = await taskRepo.findById(id);
  if (!task) throw new AppError('Task not found', 404);
  if (
    requestingUser.role === ROLES.USER &&
    task.userId._id.toString() !== requestingUser.id
  ) {
    throw new AppError('Access denied', 403);
  }
  await taskRepo.deleteById(id);
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };
