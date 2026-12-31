import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyAdmin } from '../../middlewares/verifyRole.js';
import * as userController from './user.controller.js';

export const userRouter = Router();
export const adminUserRouter = Router();

userRouter.get('/me', verifyToken, userController.getMe);
userRouter.patch('/profile', verifyToken, userController.updateProfile);

adminUserRouter.get('/', verifyToken, verifyAdmin, userController.getAllUsers);
adminUserRouter.patch('/:id/verify', verifyToken, verifyAdmin, userController.verifyOperator);
adminUserRouter.patch('/:id', verifyToken, verifyAdmin, userController.adminUpdateUser);
adminUserRouter.delete('/:id', verifyToken, verifyAdmin, userController.adminDeleteUser);
