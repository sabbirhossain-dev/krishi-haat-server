import Stripe from 'stripe';
import { env } from '../../config/env.js';
import { Order } from '../order/order.model.js';
import { Batch } from '../batch/batch.model.js';
import { Payment } from './payment.model.js';

function getStripeClient() {
  if (!env.stripeSecretKey || env.stripeSecretKey.startsWith('sk_test_your_')) {
    const err = new Error('Stripe secret key is not configured on the server');
    err.statusCode = 500;
    throw err;
  }
  return new Stripe(env.stripeSecretKey);
}

export async function createStripeCheckoutSession({ order, batch, buyerEmail }) {
  const stripe = getStripeClient();

  const lineItems = [
    {
      price_data: {
        currency: 'bdt',
        product_data: {
          name: `${batch.title} (${batch.cropName})`,
          description: `Pre-order ${order.quantityKg} kg from ${batch.farmName}`,
          images: batch.image ? [batch.image] : undefined,
        },
        unit_amount: Math.round(order.pricePerKg * 100),
      },
      quantity: order.quantityKg,
    },
  ];

  if (order.deliveryCharge > 0) {
    lineItems.push({
      price_data: {
        currency: 'bdt',
        product_data: {
          name: 'Farm-to-Home Delivery Charge',
        },
        unit_amount: Math.round(order.deliveryCharge * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: buyerEmail,
    line_items: lineItems,
    metadata: {
      orderId: order._id.toString(),
      batchId: batch._id.toString(),
      tranId: order.tranId,
    },
    success_url: `${env.serverUrl}/api/payment/success?session_id={CHECKOUT_SESSION_ID}&tran_id=${order.tranId}`,
    cancel_url: `${env.serverUrl}/api/payment/cancel?tran_id=${order.tranId}`,
  });

  return session;
}

export async function handleStripeSuccess({ sessionId, tranId }) {
  if (!sessionId || !tranId) {
    return `${env.clientUrl}/payment/fail`;
  }

  const order = await Order.findOne({ tranId });
  if (!order) {
    return `${env.clientUrl}/payment/fail`;
  }

  // Idempotency guard if user refreshes the success callback URL
  if (order.paymentStatus === 'paid') {
    return `${env.clientUrl}/payment/success?tranId=${tranId}`;
  }
  if (order.paymentStatus === 'refund_pending') {
    return `${env.clientUrl}/payment/success?tranId=${tranId}&refundPending=true`;
  }

  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  const isPaid =
    session.payment_status === 'paid' &&
    session.metadata?.tranId === tranId &&
    session.amount_total === Math.round(order.totalAmount * 100);

  if (!isPaid) {
    order.status = 'failed';
    await order.save();

    await Payment.create({
      orderId: order._id,
      batchId: order.batchId,
      tranId: order.tranId,
      valId: session.id || '',
      amount: order.totalAmount,
      currency: 'BDT',
      status: 'FAILED',
      cardType: 'Stripe Card',
      buyerEmail: order.buyerEmail,
      operatorEmail: order.operatorEmail,
      cropName: order.cropName,
    });

    return `${env.clientUrl}/payment/fail?tranId=${tranId}`;
  }

  // Save VALID payment record
  await Payment.create({
    orderId: order._id,
    batchId: order.batchId,
    tranId: order.tranId,
    valId: typeof session.payment_intent === 'string' ? session.payment_intent : session.id,
    amount: order.totalAmount,
    currency: 'BDT',
    status: 'VALID',
    cardType: 'Stripe Card',
    buyerEmail: order.buyerEmail,
    operatorEmail: order.operatorEmail,
    cropName: order.cropName,
  });

  // Challenge 4: Atomic conditional update to prevent overselling
  const updatedBatch = await Batch.findOneAndUpdate(
    { _id: order.batchId, status: 'open', availableKg: { $gte: order.quantityKg } },
    { $inc: { availableKg: -order.quantityKg } },
    { new: true }
  );

  if (!updatedBatch) {
    order.status = 'cancelled';
    order.paymentStatus = 'refund_pending';
    await order.save();
    return `${env.clientUrl}/payment/success?tranId=${tranId}&refundPending=true`;
  }

  order.status = 'confirmed';
  order.paymentStatus = 'paid';
  await order.save();

  return `${env.clientUrl}/payment/success?tranId=${tranId}`;
}

export async function handleStripeFailOrCancel({ tranId, outcome }) {
  if (!tranId) {
    return `${env.clientUrl}/payment/${outcome === 'CANCELLED' ? 'cancel' : 'fail'}`;
  }

  const order = await Order.findOne({ tranId });
  if (order && order.paymentStatus === 'unpaid') {
    order.status = 'failed';
    await order.save();

    await Payment.create({
      orderId: order._id,
      batchId: order.batchId,
      tranId: order.tranId,
      valId: '',
      amount: order.totalAmount,
      currency: 'BDT',
      status: outcome,
      cardType: 'Stripe Card',
      buyerEmail: order.buyerEmail,
      operatorEmail: order.operatorEmail,
      cropName: order.cropName,
    });
  }

  const target = outcome === 'CANCELLED' ? 'cancel' : 'fail';
  return `${env.clientUrl}/payment/${target}?tranId=${tranId}`;
}

export async function getMyPayments(buyerEmail) {
  return Payment.find({ buyerEmail: buyerEmail.toLowerCase() })
    .sort({ createdAt: -1 })
    .lean();
}

export async function getAllPaymentsAdmin(statusFilter) {
  const query = {};
  if (statusFilter && ['VALID', 'FAILED', 'CANCELLED'].includes(statusFilter)) {
    query.status = statusFilter;
  }

  const [payments, revenueAgg] = await Promise.all([
    Payment.find(query).sort({ createdAt: -1 }).lean(),
    Payment.aggregate([
      { $match: { status: 'VALID' } },
      { $group: { _id: null, totalValidRevenue: { $sum: '$amount' } } },
    ]),
  ]);

  const totalValidRevenue = revenueAgg[0]?.totalValidRevenue || 0;
  return { payments, totalValidRevenue };
}
