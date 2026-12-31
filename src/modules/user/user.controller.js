import * as userService from './user.service.js';

export async function getMe(req, res, next) {
  try {
    const user = await userService.getUserByEmail(req.user.email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updated = await userService.updateUserProfile(req.user.email, req.body);
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(req, res, next) {
  try {
    const users = await userService.listAllUsers(req.query.role);
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}

export async function verifyOperator(req, res, next) {
  try {
    const updated = await userService.toggleOperatorVerification(
      req.params.id,
      req.body?.isVerified
    );
    res.json({
      success: true,
      message: updated.isVerified ? 'Operator verified' : 'Operator unverified',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminUpdateUser(req, res, next) {
  try {
    const updated = await userService.adminUpdateUser(req.params.id, req.body);
    res.json({
      success: true,
      message: 'User updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminDeleteUser(req, res, next) {
  try {
    const result = await userService.adminDeleteUser(req.params.id, req.user.email);
    res.json({
      success: true,
      message: 'User deleted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
