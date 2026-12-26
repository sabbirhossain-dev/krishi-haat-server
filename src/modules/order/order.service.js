import { Batch } from '../batch/batch.model.js';
import { Order } from './order.model.js';
import { generateTranId } from '../../utils/generateTranId.js';
import { createStripeCheckoutSession } from '../payment/payment.service.js';

export async function createPreOrder(buyerUser, payload) {
  const { batchId, quantityKg, buyerPhone, deliveryAddress, deliveryDistrict } = payload;

  if (!batchId || !buyerPhone || !deliveryAddress || !deliveryDistrict) {
    const err = new Error('All delivery details and batchId are required');
    err.statusCode = 400;
    throw err;
  }

  const qty = Number(quantityKg);
  if (!Number.isInteger(qty) || qty <= 0) {
    const err = new Error('Quantity must be a positive whole number');
    err.statusCode = 400;
    throw err;
  }

  const batch = await Batch.findById(batchId).lean();
  if (!batch) {
    const err = new Error('Harvest batch not found');
    err.statusCode = 404;
    throw err;
  }

  if (batch.status !== 'open') {
    const err = new Error('This batch is no longer open for pre-orders');
    err.statusCode = 400;
    throw err;
  }

  if (new Date(batch.harvestDate) <= new Date()) {
    const err = new Error('Pre-orders have closed because the harvest date has passed');
    err.statusCode = 400;
    throw err;
  }

  if (qty < batch.minOrderKg) {
    const err = new Error(`Minimum order quantity is ${batch.minOrderKg} kg`);
    err.statusCode = 400;
    throw err;
  }

  if (qty > batch.availableKg) {
    const err = new Error(`Only ${batch.availableKg} kg available in this batch`);
    err.statusCode = 400;
    throw err;
  }

  // Always calculate totalAmount on the server
  const totalAmount = qty * batch.pricePerKg + batch.deliveryCharge;
  const tranId = generateTranId();

  const order = await Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyerUser.name,
    buyerEmail: buyerUser.email.toLowerCase(),
    buyerPhone: String(buyerPhone).trim(),
    deliveryAddress: String(deliveryAddress).trim(),
    deliveryDistrict: String(deliveryDistrict).trim(),
    quantityKg: qty,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    status: 'pending',
    paymentStatus: 'unpaid',
    tranId,
  });

  const session = await createStripeCheckoutSession({
    order: order.toObject(),
    batch,
    buyerEmail: buyerUser.email,
  });

  return {
    orderId: order._id,
    tranId,
    checkoutUrl: session.url,
    sessionId: session.id,
  };
}

export async function getMyOrders(buyerEmail, statusFilter) {
  const query = { buyerEmail: buyerEmail.toLowerCase() };
  if (
    statusFilter &&
    ['pending', 'confirmed', 'dispatched', 'delivered', 'failed', 'cancelled'].includes(statusFilter)
  ) {
    query.status = statusFilter;
  }
  return Order.find(query).sort({ createdAt: -1 }).lean();
}

export async function getOrderByTranId(tranId, buyerEmail) {
  const order = await Order.findOne({
    tranId,
    buyerEmail: buyerEmail.toLowerCase(),
  }).lean();

  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }
  return order;
}
