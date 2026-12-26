import mongoose from 'mongoose';
import { CROP_CATEGORIES } from '../crop/crop.model.js';

const batchSchema = new mongoose.Schema(
  {
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
    },
    cropName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: CROP_CATEGORIES,
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    harvestDate: { type: Date, required: true },
    totalKg: { type: Number, required: true, min: 1 },
    availableKg: { type: Number, required: true, min: 0 },
    pricePerKg: { type: Number, required: true, min: 1 },
    minOrderKg: { type: Number, required: true, min: 1 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['open', 'dispatched', 'delivered', 'cancelled'],
      default: 'open',
    },
    operatorName: { type: String, required: true, trim: true },
    operatorEmail: { type: String, required: true, lowercase: true, trim: true },
    farmName: { type: String, required: true, trim: true },
  },
  {
    collection: 'batches',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

batchSchema.index({ status: 1, createdAt: -1 });
batchSchema.index({ category: 1, district: 1 });
batchSchema.index({ operatorEmail: 1 });

export const Batch = mongoose.models.Batch || mongoose.model('Batch', batchSchema);
