import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyAdmin, verifyOperator, verifyUser } from '../../middlewares/verifyRole.js';
import * as statsController from './stats.controller.js';

export const userStatsRouter = Router();
export const operatorStatsRouter = Router();
export const adminStatsRouter = Router();

userStatsRouter.get('/', verifyToken, verifyUser, statsController.getUserStats);
operatorStatsRouter.get('/', verifyToken, verifyOperator, statsController.getOperatorStats);
adminStatsRouter.get('/', verifyToken, verifyAdmin, statsController.getAdminStats);
