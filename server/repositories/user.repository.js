const User = require('../models/User.model');

const findById = (id) =>
  User.findById(id).select('-password -refreshToken');

const findByIdWithPassword = (id) =>
  User.findById(id).select('+password');

const findByIdWithRefreshToken = (id) =>
  User.findById(id).select('+refreshToken');

const findByEmail = (email) =>
  User.findOne({ email });

const findByEmailWithPassword = (email) =>
  User.findOne({ email }).select('+password +refreshToken');

const createUser = (data) => User.create(data);

const updateById = (id, data) =>
  User.findByIdAndUpdate(id, data, { new: true, runValidators: true }).select(
    '-password -refreshToken'
  );

const updateRefreshToken = (id, hashedToken) =>
  User.findByIdAndUpdate(id, { refreshToken: hashedToken }, { new: true });

const softDeleteById = (id) =>
  User.findByIdAndUpdate(id, { isActive: false }, { new: true }).select(
    '-password -refreshToken'
  );

const findAllPaginated = async ({ page = 1, limit = 10, role, isActive, search, excludeRole }) => {
  const query = {};

  if (role) query.role = role;
  if (excludeRole) query.role = { $ne: excludeRole };
  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true' || isActive === true;
  }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-password -refreshToken')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  return {
    users,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = {
  findById,
  findByIdWithPassword,
  findByIdWithRefreshToken,
  findByEmail,
  findByEmailWithPassword,
  createUser,
  updateById,
  updateRefreshToken,
  softDeleteById,
  findAllPaginated,
};
