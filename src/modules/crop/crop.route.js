import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyAdmin } from '../../middlewares/verifyRole.js';
import * as cropController from './crop.controller.js';

export const cropRouter = Router();

cropRouter.get('/', cropController.getCrops);
cropRouter.post('/', verifyToken, verifyAdmin, cropController.createCrop);
cropRouter.patch('/:id', verifyToken, verifyAdmin, cropController.updateCrop);
cropRouter.delete('/:id', verifyToken, verifyAdmin, cropController.deleteCrop);
