import { Router } from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import {
  verifyAdmin,
  verifyOperator,
  verifyVerifiedOperator,
} from '../../middlewares/verifyRole.js';
import * as batchController from './batch.controller.js';

export const batchRouter = Router();
export const adminBatchRouter = Router();

batchRouter.get('/', batchController.getBatches);
batchRouter.get('/operator/my', verifyToken, verifyOperator, batchController.getMyBatches);
batchRouter.get('/:id', batchController.getBatchById);
batchRouter.post('/', verifyToken, verifyVerifiedOperator, batchController.createBatch);
batchRouter.patch('/:id', verifyToken, verifyVerifiedOperator, batchController.updateBatch);
batchRouter.delete('/:id', verifyToken, verifyOperator, batchController.deleteBatch);
batchRouter.patch('/:id/status', verifyToken, verifyOperator, batchController.updateBatchStatus);
batchRouter.get('/:id/orders', verifyToken, verifyOperator, batchController.getBatchOrders);

adminBatchRouter.get('/', verifyToken, verifyAdmin, batchController.getAllBatchesAdmin);
