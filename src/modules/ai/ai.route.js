import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyUser, verifyVerifiedOperator } from '../../middlewares/verifyRole.js';
import * as aiController from './ai.controller.js';

export const aiRouter = Router();

aiRouter.post('/assistant', verifyToken, verifyUser, aiController.askAssistant);
aiRouter.post('/describe-batch', verifyToken, verifyVerifiedOperator, aiController.describeBatch);
