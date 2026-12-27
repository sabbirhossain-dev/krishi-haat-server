import { Batch } from '../batch/batch.model.js';
import { Order } from '../order/order.model.js';
import { Payment } from '../payment/payment.model.js';
import { User } from '../user/user.model.js';

export async function getUserStats(buyerEmail) {
  const email = buyerEmail.toLowerCase();

  const [orderAgg] = await Order.aggregate([
    { $match: { buyerEmail: email } },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        activeOrders: {
          $sum: {
            $cond: [{ $in: ['$status', ['confirmed', 'dispatched']] }, 1, 0],
          },
        },
        totalKgPurchased: {
          $sum: {
            $cond: [
              { $in: ['$status', ['confirmed', 'dispatched', 'delivered']] },
              '$quantityKg',
              0,
            ],
          },
        },
        totalSpent: {
          $sum: {
            $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0],
          },
        },
      },
    },
  ]);

  return {
    totalOrders: orderAgg?.totalOrders || 0,
    activeOrders: orderAgg?.activeOrders || 0,
    totalKgPurchased: orderAgg?.totalKgPurchased || 0,
    totalSpent: orderAgg?.totalSpent || 0,
  };
}

export async function getOperatorStats(operatorEmail) {
  const email = operatorEmail.toLowerCase();

  const [[batchAgg], [paymentAgg]] = await Promise.all([
    Batch.aggregate([
      { $match: { operatorEmail: email } },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          openBatches: {
            $sum: {
              $cond: [{ $eq: ['$status', 'open'] }, 1, 0],
            },
          },
          totalKgSold: {
            $sum: { $subtract: ['$totalKg', '$availableKg'] },
          },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { operatorEmail: email, status: 'VALID' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  return {
    totalBatches: batchAgg?.totalBatches || 0,
    openBatches: batchAgg?.openBatches || 0,
    totalKgSold: batchAgg?.totalKgSold || 0,
    totalRevenue: paymentAgg?.totalRevenue || 0,
  };
}

export async function getAdminStats() {
  const [[userAgg], totalBatches, [paymentAgg], revenueByCategory] = await Promise.all([
    User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          totalOperators: {
            $sum: { $cond: [{ $eq: ['$role', 'operator'] }, 1, 0] },
          },
          pendingOperators: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$role', 'operator'] },
                    { $eq: ['$isVerified', false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
    Batch.countDocuments(),
    Payment.aggregate([
      { $match: { status: 'VALID' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { status: 'VALID' } },
      {
        $lookup: {
          from: 'batches',
          localField: 'batchId',
          foreignField: '_id',
          as: 'batch',
        },
      },
      { $unwind: { path: '$batch', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$batch.category', 'Other'] },
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          revenue: 1,
          transactions: 1,
        },
      },
      { $sort: { revenue: -1 } },
    ]),
  ]);

  return {
    totalUsers: userAgg?.totalUsers || 0,
    totalOperators: userAgg?.totalOperators || 0,
    pendingOperators: userAgg?.pendingOperators || 0,
    totalBatches,
    totalRevenue: paymentAgg?.totalRevenue || 0,
    revenueByCategory,
  };
}
