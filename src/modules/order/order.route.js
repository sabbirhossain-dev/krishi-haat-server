import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyUser } from '../../middlewares/verifyRole.js';
import * as orderController from './order.controller.js';

export const orderRouter = Router();

orderRouter.post('/', verifyToken, verifyUser, orderController.createOrder);
orderRouter.get('/my', verifyToken, verifyUser, orderController.getMyOrders);
orderRouter.get('/by-tran/:tranId', verifyToken, verifyUser, orderController.getOrderByTranId);
