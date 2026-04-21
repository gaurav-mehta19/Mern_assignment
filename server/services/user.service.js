const userRepo = require('../repositories/user.repository');
const { hashPassword, comparePassword } = require('../utils/hash.utils');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt.utils');
const AppError = require('../utils/AppError');
const ROLES = require('../constants/roles');
const bcrypt = require('bcryptjs');

// Auth services

const register = async (data) => {
  const existing = await userRepo.findByEmail(data.email);
  if (existing) throw new AppError('Email already in use', 409);
  const hashed = await hashPassword(data.password);
  return userRepo.createUser({ name: data.name, email: data.email, password: hashed, role: ROLES.USER });
};

const login = async ({ email, password }) => {
  const user = await userRepo.findByEmailWithPassword(email);
  if (!user) throw new AppError('Invalid email or password', 401);
  if (!user.isActive) throw new AppError('Account is deactivated. Contact admin.', 403);

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new AppError('Invalid email or password', 401);

  const payload = { id: user._id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const hashedRefresh = await bcrypt.hash(refreshToken, 10);
  await userRepo.updateRefreshToken(user._id, hashedRefresh);

  const userObj = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };

  return { accessToken, refreshToken, user: userObj };
};

const refresh = async (token) => {
  if (!token) throw new AppError('Refresh token missing', 401);

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await userRepo.findByIdWithRefreshToken(decoded.id);
  if (!user || !user.refreshToken) throw new AppError('Session expired. Please login again.', 401);

  const isValid = await bcrypt.compare(token, user.refreshToken);
  if (!isValid) throw new AppError('Invalid refresh token', 401);

  if (!user.isActive) throw new AppError('Account is deactivated', 403);

  const payload = { id: user._id, role: user.role };
  const newAccessToken = signAccessToken(payload);

  return { accessToken: newAccessToken };
};

const logout = async (userId) => {
  await userRepo.updateRefreshToken(userId, null);
};

// User services

const getAllUsers = async (requestingUser, filters) => {
  const sanitizedFilters = { ...filters };

  if (requestingUser.role === ROLES.MANAGER) {
    sanitizedFilters.excludeRole = ROLES.ADMIN;
  }

  return userRepo.findAllPaginated(sanitizedFilters);
};

const getUserById = async (id, requestingUser) => {
  const user = await userRepo.findById(id);
  if (!user) throw new AppError('User not found', 404);

  if (requestingUser.role === ROLES.MANAGER && user.role === ROLES.ADMIN) {
    throw new AppError('Access denied', 403);
  }

  return user;
};

const createUser = async (data, creatorId) => {
  const existing = await userRepo.findByEmail(data.email);
  if (existing) throw new AppError('Email already in use', 409);

  const hashed = await hashPassword(data.password);
  return userRepo.createUser({ ...data, password: hashed, createdBy: creatorId });
};

const updateUser = async (id, data, updaterId) => {
  const user = await userRepo.findById(id);
  if (!user) throw new AppError('User not found', 404);

  if (data.password) {
    data.password = await hashPassword(data.password);
  }

  return userRepo.updateById(id, { ...data, updatedBy: updaterId });
};

const deleteUser = async (id) => {
  const user = await userRepo.findById(id);
  if (!user) throw new AppError('User not found', 404);
  return userRepo.softDeleteById(id);
};

// Profile services

const getProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const updateProfile = async (userId, data) => {
  const allowed = {};
  if (data.name) allowed.name = data.name;
  if (data.password) allowed.password = await hashPassword(data.password);

  return userRepo.updateById(userId, { ...allowed, updatedBy: userId });
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getProfile,
  updateProfile,
};
