import { Batch } from './batch.model.js';
import { Crop } from '../crop/crop.model.js';
import { Order } from '../order/order.model.js';

export async function listBatches({
  search = '',
  category = '',
  district = '',
  sort = '',
  page = 1,
  limit = 9,
  status = 'open',
  inStock = false,
} = {}) {
  const query = {};

  if (status) {
    query.status = status;
  }

  if (inStock) {
    query.availableKg = { $gt: 0 };
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { cropName: regex }];
  }

  if (category && category.trim()) {
    query.category = category.trim();
  }

  if (district && district.trim()) {
    query.district = district.trim();
  }

  let sortBy = { createdAt: -1 };
  if (sort === 'price-asc') {
    sortBy = { pricePerKg: 1 };
  } else if (sort === 'price-desc') {
    sortBy = { pricePerKg: -1 };
  } else if (sort === 'harvest-asc') {
    sortBy = { harvestDate: 1 };
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Number(limit) || 9);

  const [batches, total] = await Promise.all([
    Batch.find(query)
      .sort(sortBy)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Batch.countDocuments(query),
  ]);

  return {
    batches: batches.map((b) => ({
      ...b,
      soldKg: Math.max(0, b.totalKg - b.availableKg),
    })),
    total,
    page: safePage,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
}

export async function getBatchById(id) {
  const batch = await Batch.findById(id).lean();
  if (!batch) {
    const err = new Error('Batch not found');
    err.statusCode = 404;
    throw err;
  }
  return {
    ...batch,
    soldKg: Math.max(0, batch.totalKg - batch.availableKg),
  };
}

export async function createBatch(operatorUser, payload) {
  const crop = await Crop.findById(payload.cropId).lean();
  if (!crop) {
    const err = new Error('Selected crop not found');
    err.statusCode = 404;
    throw err;
  }

  if (!crop.isActive) {
    const err = new Error('Cannot create a batch for an inactive crop');
    err.statusCode = 400;
    throw err;
  }

  const harvestDate = new Date(payload.harvestDate);
  if (Number.isNaN(harvestDate.getTime()) || harvestDate <= new Date()) {
    const err = new Error('Harvest date must be a valid future date');
    err.statusCode = 400;
    throw err;
  }

  const totalKg = Number(payload.totalKg);
  const pricePerKg = Number(payload.pricePerKg);
  const minOrderKg = Number(payload.minOrderKg);
  const deliveryCharge = Number(payload.deliveryCharge);

  if (totalKg <= 0 || pricePerKg <= 0 || minOrderKg <= 0 || deliveryCharge < 0) {
    const err = new Error('Quantities and prices must be positive numbers');
    err.statusCode = 400;
    throw err;
  }

  if (minOrderKg > totalKg) {
    const err = new Error('Minimum order kg cannot exceed total kg');
    err.statusCode = 400;
    throw err;
  }

  const batch = await Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title: payload.title,
    description: payload.description,
    image: payload.image || crop.image,
    district: payload.district,
    harvestDate,
    totalKg,
    availableKg: totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge,
    status: 'open',
    operatorName: operatorUser.name,
    operatorEmail: operatorUser.email.toLowerCase(),
    farmName: operatorUser.farmName || operatorUser.name,
  });

  return batch.toObject();
}

export async function getOperatorBatches(operatorEmail) {
  return Batch.find({ operatorEmail: operatorEmail.toLowerCase() })
    .sort({ createdAt: -1 })
    .lean();
}

export async function updateBatch(id, operatorEmail, payload) {
  const batch = await Batch.findById(id);
  if (!batch) {
    const err = new Error('Batch not found');
    err.statusCode = 404;
    throw err;
  }

  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    const err = new Error('Forbidden: You do not own this batch');
    err.statusCode = 403;
    throw err;
  }

  if (batch.status !== 'open') {
    const err = new Error('Only open batches can be edited');
    err.statusCode = 400;
    throw err;
  }

  const soldKg = batch.totalKg - batch.availableKg;

  if (payload.totalKg !== undefined) {
    const newTotalKg = Number(payload.totalKg);
    if (newTotalKg < soldKg || newTotalKg <= 0) {
      const err = new Error(`Total kg cannot be lower than already sold kg (${soldKg} kg)`);
      err.statusCode = 400;
      throw err;
    }
    batch.totalKg = newTotalKg;
    batch.availableKg = newTotalKg - soldKg;
  }

  if (payload.harvestDate !== undefined) {
    const nextDate = new Date(payload.harvestDate);
    if (Number.isNaN(nextDate.getTime()) || nextDate <= new Date()) {
      const err = new Error('Harvest date must be a future date');
      err.statusCode = 400;
      throw err;
    }
    batch.harvestDate = nextDate;
  }

  const editableFields = ['title', 'description', 'image', 'district', 'pricePerKg', 'minOrderKg', 'deliveryCharge'];
  for (const field of editableFields) {
    if (payload[field] !== undefined) {
      batch[field] = payload[field];
    }
  }

  await batch.save();
  return batch.toObject();
}

export async function deleteBatch(id, operatorEmail) {
  const batch = await Batch.findById(id);
  if (!batch) {
    const err = new Error('Batch not found');
    err.statusCode = 404;
    throw err;
  }

  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    const err = new Error('Forbidden: You do not own this batch');
    err.statusCode = 403;
    throw err;
  }

  const confirmedCount = await Order.countDocuments({
    batchId: id,
    status: { $in: ['confirmed', 'dispatched', 'delivered'] },
  });

  if (confirmedCount > 0) {
    const err = new Error('Cannot delete a batch that has confirmed orders');
    err.statusCode = 400;
    throw err;
  }

  await Batch.findByIdAndDelete(id);
  return { deletedId: id };
}

export async function updateBatchStatus(id, operatorEmail, nextStatus) {
  const batch = await Batch.findById(id);
  if (!batch) {
    const err = new Error('Batch not found');
    err.statusCode = 404;
    throw err;
  }

  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    const err = new Error('Forbidden: You do not own this batch');
    err.statusCode = 403;
    throw err;
  }

  const currentStatus = batch.status;
  const allowedTransitions = {
    open: ['dispatched', 'cancelled'],
    dispatched: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
    const err = new Error(`Invalid status transition from '${currentStatus}' to '${nextStatus}'`);
    err.statusCode = 400;
    throw err;
  }

  batch.status = nextStatus;
  await batch.save();

  if (nextStatus === 'dispatched') {
    await Order.updateMany(
      { batchId: batch._id, status: 'confirmed' },
      { $set: { status: 'dispatched' } }
    );
  } else if (nextStatus === 'delivered') {
    await Order.updateMany(
      { batchId: batch._id, status: 'dispatched' },
      { $set: { status: 'delivered' } }
    );
  } else if (nextStatus === 'cancelled') {
    await Order.updateMany(
      { batchId: batch._id, status: 'confirmed' },
      { $set: { status: 'cancelled', paymentStatus: 'refund_pending' } }
    );
  }

  return batch.toObject();
}

export async function getBatchOrders(id, operatorEmail) {
  const batch = await Batch.findById(id).lean();
  if (!batch) {
    const err = new Error('Batch not found');
    err.statusCode = 404;
    throw err;
  }

  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    const err = new Error('Forbidden: You do not own this batch');
    err.statusCode = 403;
    throw err;
  }

  const orders = await Order.find({ batchId: id }).sort({ createdAt: -1 }).lean();

  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
  const totalOrders = orders.length;
  const totalKgSold = batch.totalKg - batch.availableKg;
  const kgLeft = batch.availableKg;
  const revenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return {
    batch,
    orders,
    summary: {
      totalOrders,
      totalKgSold,
      kgLeft,
      revenue,
    },
  };
}

export async function listAllBatchesAdmin(statusFilter) {
  const query = {};
  if (statusFilter && ['open', 'dispatched', 'delivered', 'cancelled'].includes(statusFilter)) {
    query.status = statusFilter;
  }
  return Batch.find(query).sort({ createdAt: -1 }).lean();
}
