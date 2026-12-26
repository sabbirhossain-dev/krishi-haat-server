import { User } from '../modules/user/user.model.js';

async function loadUserFromReq(req, res) {
  const user = await User.findOne({ email: req.user.email.toLowerCase() }).lean();
  if (!user) {
    res.status(403).json({
      success: false,
      message: 'Forbidden: User account not found',
    });
    return null;
  }
  req.dbUser = user;
  return user;
}

export async function verifyUser(req, res, next) {
  try {
    const user = await loadUserFromReq(req, res);
    if (!user) return;

    if (user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Buyer access only',
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}

export async function verifyOperator(req, res, next) {
  try {
    const user = await loadUserFromReq(req, res);
    if (!user) return;

    if (user.role !== 'operator') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Operator access only',
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}

export async function verifyVerifiedOperator(req, res, next) {
  try {
    const user = req.dbUser || (await loadUserFromReq(req, res));
    if (!user) return;

    if (user.role !== 'operator') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Operator access only',
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Operator account is waiting for admin verification',
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}

export async function verifyAdmin(req, res, next) {
  try {
    const user = await loadUserFromReq(req, res);
    if (!user) return;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Admin access only',
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}
