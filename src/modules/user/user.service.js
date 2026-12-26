import { User } from './user.model.js';

export async function getUserByEmail(email) {
  return User.findOne({ email: email.toLowerCase() }).lean();
}

export async function updateUserProfile(email, payload) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (!existing) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const allowedUpdates = {
    name: payload.name ?? existing.name,
    image: payload.image ?? existing.image,
    phone: payload.phone ?? existing.phone,
    district: payload.district ?? existing.district,
    address: payload.address ?? existing.address,
  };

  if (existing.role === 'operator' && payload.farmName !== undefined) {
    allowedUpdates.farmName = payload.farmName;
  }

  const updated = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  ).lean();

  return updated;
}

export async function listAllUsers(roleFilter) {
  const query = {};
  if (roleFilter && ['user', 'operator', 'admin'].includes(roleFilter)) {
    query.role = roleFilter;
  }
  return User.find(query).sort({ createdAt: -1 }).lean();
}

export async function toggleOperatorVerification(userId, isVerified) {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  if (user.role !== 'operator') {
    const err = new Error('Only operator accounts can be verified');
    err.statusCode = 400;
    throw err;
  }

  user.isVerified = typeof isVerified === 'boolean' ? isVerified : !user.isVerified;
  await user.save();
  return user.toObject();
}
