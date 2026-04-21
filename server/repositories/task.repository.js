const Task = require('../models/Task.model');

const findById = (id) =>
  Task.findById(id).populate('userId', 'name email');

const findAllPaginated = async ({ page = 1, limit = 10, userId, status, priority, search }) => {
  const query = {};
  if (userId) query.userId = userId;
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) query.title = { $regex: search, $options: 'i' };

  const skip = (page - 1) * limit;
  const total = await Task.countDocuments(query);
  const tasks = await Task.find(query)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  return { tasks, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

const createTask = (data) => Task.create(data);

const updateById = (id, data) =>
  Task.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate('userId', 'name email');

const deleteById = (id) => Task.findByIdAndDelete(id);

module.exports = { findById, findAllPaginated, createTask, updateById, deleteById };
