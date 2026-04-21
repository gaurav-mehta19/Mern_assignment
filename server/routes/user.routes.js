const express = require('express');
const router = express.Router();
const controller = require('../controllers/user.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  loginValidator,
  registerValidator,
  createUserValidator,
  updateUserValidator,
  updateProfileValidator,
} = require('../validators/user.validator');
const ROLES = require('../constants/roles');

// Auth routes
router.post('/auth/register', registerValidator, validate, controller.register);
router.post('/auth/login', loginValidator, validate, controller.login);
router.post('/auth/refresh', controller.refresh);
router.post('/auth/logout', verifyToken, controller.logout);

// Profile routes
router.get('/profile', verifyToken, controller.getProfile);
router.put('/profile', verifyToken, updateProfileValidator, validate, controller.updateProfile);

// User CRUD routes
router.get(
  '/users',
  verifyToken,
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  controller.getAllUsers
);
router.post(
  '/users',
  verifyToken,
  authorizeRoles(ROLES.ADMIN),
  createUserValidator,
  validate,
  controller.createUser
);
router.get(
  '/users/:id',
  verifyToken,
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  controller.getUserById
);
router.put(
  '/users/:id',
  verifyToken,
  authorizeRoles(ROLES.ADMIN),
  updateUserValidator,
  validate,
  controller.updateUser
);
router.delete(
  '/users/:id',
  verifyToken,
  authorizeRoles(ROLES.ADMIN),
  controller.deleteUser
);

module.exports = router;
