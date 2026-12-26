import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyAdmin, verifyUser } from '../../middlewares/verifyRole.js';
import * as paymentController from './payment.controller.js';

export const paymentRouter = Router();
export const adminPaymentRouter = Router();

paymentRouter.get('/success', paymentController.paymentSuccess);
paymentRouter.get('/fail', paymentController.paymentFail);
paymentRouter.get('/cancel', paymentController.paymentCancel);
paymentRouter.get('/my', verifyToken, verifyUser, paymentController.getMyPayments);

adminPaymentRouter.get('/', verifyToken, verifyAdmin, paymentController.getAllPaymentsAdmin);
