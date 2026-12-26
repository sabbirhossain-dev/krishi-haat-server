import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    tranId: { type: String, required: true },
    valId: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'BDT' },
    status: {
      type: String,
      enum: ['VALID', 'FAILED', 'CANCELLED'],
      required: true,
    },
    cardType: { type: String, default: '' },
    buyerEmail: { type: String, required: true, lowercase: true, trim: true },
    operatorEmail: { type: String, required: true, lowercase: true, trim: true },
    cropName: { type: String, required: true },
  },
  {
    collection: 'payments',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

paymentSchema.index({ buyerEmail: 1, createdAt: -1 });
paymentSchema.index({ operatorEmail: 1, status: 1 });

export const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
