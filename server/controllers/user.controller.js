const userService = require('../services/user.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response.utils');
const { NODE_ENV } = require('../config/env');

// Auth controllers

const register = asyncHandler(async (req, res) => {
  const user = await userService.register(req.body);
  res.status(201).json(successResponse('Registration successful', user));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { accessToken, refreshToken, user } = await userService.login({ email, password });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json(successResponse('Login successful', { accessToken, user }));
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  const { accessToken } = await userService.refresh(token);
  res.json(successResponse('Token refreshed', { accessToken }));
});

const logout = asyncHandler(async (req, res) => {
  await userService.logout(req.user.id);
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
  });
  res.json(successResponse('Logged out successfully'));
});

// User controllers

const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, role, isActive, search } = req.query;
  const result = await userService.getAllUsers(req.user, { page, limit, role, isActive, search });
  res.json(successResponse('Users fetched', result));
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id, req.user);
  res.json(successResponse('User fetched', user));
});

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body, req.user.id);
  res.status(201).json(successResponse('User created', user));
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body, req.user.id);
  res.json(successResponse('User updated', user));
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await userService.deleteUser(req.params.id);
  res.json(successResponse('User deactivated', user));
});

// Profile controllers

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  res.json(successResponse('Profile fetched', user));
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  res.json(successResponse('Profile updated', user));
});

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
