import * as statsService from './stats.service.js';

export async function getUserStats(req, res, next) {
  try {
    const data = await statsService.getUserStats(req.user.email);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getOperatorStats(req, res, next) {
  try {
    const data = await statsService.getOperatorStats(req.user.email);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAdminStats(req, res, next) {
  try {
    const data = await statsService.getAdminStats();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
