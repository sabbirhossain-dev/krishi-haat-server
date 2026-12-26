import * as orderService from './order.service.js';

export async function createOrder(req, res, next) {
  try {
    const result = await orderService.createPreOrder(req.dbUser, req.body);
    res.status(201).json({
      success: true,
      message: 'Pre-order initiated. Redirecting to Stripe Checkout...',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await orderService.getMyOrders(req.user.email, req.query.status);
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrderByTranId(req, res, next) {
  try {
    const order = await orderService.getOrderByTranId(req.params.tranId, req.user.email);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}
