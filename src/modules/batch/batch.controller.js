import * as batchService from './batch.service.js';

export async function getBatches(req, res, next) {
  try {
    const result = await batchService.listBatches({
      search: req.query.search,
      category: req.query.category,
      district: req.query.district,
      sort: req.query.sort,
      page: req.query.page,
      limit: req.query.limit,
      status: req.query.status || 'open',
      inStock: req.query.inStock === 'true',
    });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getBatchById(req, res, next) {
  try {
    const batch = await batchService.getBatchById(req.params.id);
    res.json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
}

export async function createBatch(req, res, next) {
  try {
    const batch = await batchService.createBatch(req.dbUser, req.body);
    res.status(201).json({
      success: true,
      message: 'Harvest batch created successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyBatches(req, res, next) {
  try {
    const batches = await batchService.getOperatorBatches(req.user.email);
    res.json({ success: true, data: batches });
  } catch (error) {
    next(error);
  }
}

export async function updateBatch(req, res, next) {
  try {
    const batch = await batchService.updateBatch(req.params.id, req.user.email, req.body);
    res.json({
      success: true,
      message: 'Batch updated successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBatch(req, res, next) {
  try {
    const result = await batchService.deleteBatch(req.params.id, req.user.email);
    res.json({
      success: true,
      message: 'Batch deleted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBatchStatus(req, res, next) {
  try {
    const batch = await batchService.updateBatchStatus(
      req.params.id,
      req.user.email,
      req.body.status
    );
    res.json({
      success: true,
      message: `Batch marked as ${batch.status}`,
      data: batch,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBatchOrders(req, res, next) {
  try {
    const result = await batchService.getBatchOrders(req.params.id, req.user.email);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getAllBatchesAdmin(req, res, next) {
  try {
    const batches = await batchService.listAllBatchesAdmin(req.query.status);
    res.json({ success: true, data: batches });
  } catch (error) {
    next(error);
  }
}
