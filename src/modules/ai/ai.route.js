import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyUser } from '../../middlewares/verifyRole.js';
import * as aiController from './ai.controller.js';

export const aiRouter = Router();

aiRouter.post('/assistant', verifyToken, verifyUser, aiController.askAssistant);
