import * as paymentService from './payment.service.js';

export async function paymentSuccess(req, res, next) {
  try {
    const redirectUrl = await paymentService.handleStripeSuccess({
      sessionId: req.query.session_id,
      tranId: req.query.tran_id,
    });
    res.redirect(redirectUrl);
  } catch (error) {
    next(error);
  }
}

export async function paymentFail(req, res, next) {
  try {
    const redirectUrl = await paymentService.handleStripeFailOrCancel({
      tranId: req.query.tran_id,
      outcome: 'FAILED',
    });
    res.redirect(redirectUrl);
  } catch (error) {
    next(error);
  }
}

export async function paymentCancel(req, res, next) {
  try {
    const redirectUrl = await paymentService.handleStripeFailOrCancel({
      tranId: req.query.tran_id,
      outcome: 'CANCELLED',
    });
    res.redirect(redirectUrl);
  } catch (error) {
    next(error);
  }
}

export async function getMyPayments(req, res, next) {
  try {
    const payments = await paymentService.getMyPayments(req.user.email);
    res.json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
}

export async function getAllPaymentsAdmin(req, res, next) {
  try {
    const result = await paymentService.getAllPaymentsAdmin(req.query.status);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
