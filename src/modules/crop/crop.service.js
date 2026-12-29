import { Crop, CROP_CATEGORIES } from './crop.model.js';
import { Batch } from '../batch/batch.model.js';
import { createHttpError } from '../../utils/validators.js';

export async function listCrops({ activeOnly = false } = {}) {
  const query = activeOnly ? { isActive: true } : {};
  return Crop.find(query).sort({ createdAt: -1 }).lean();
}

export async function createCrop(payload) {
  if (!payload.name?.trim() || !CROP_CATEGORIES.includes(payload.category)) {
    throw createHttpError('Valid crop name and category are required', 400);
  }
  const crop = await Crop.create({
    name: payload.name,
    category: payload.category,
    image: payload.image,
    season: payload.season,
    description: payload.description,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });
  return crop.toObject();
}

export async function updateCrop(id, payload) {
  const crop = await Crop.findById(id);
  if (!crop) {
    const err = new Error('Crop not found');
    err.statusCode = 404;
    throw err;
  }

  const fields = ['name', 'category', 'image', 'season', 'description', 'isActive'];
  for (const field of fields) {
    if (payload[field] !== undefined) {
      crop[field] = payload[field];
    }
  }

  await crop.save();
  return crop.toObject();
}

export async function deleteCrop(id) {
  const crop = await Crop.findById(id);
  if (!crop) {
    const err = new Error('Crop not found');
    err.statusCode = 404;
    throw err;
  }

  const usedInBatch = await Batch.exists({ cropId: id });
  if (usedInBatch) {
    const err = new Error('Cannot delete a crop that is used by batches. Deactivate it instead.');
    err.statusCode = 400;
    throw err;
  }

  await Crop.findByIdAndDelete(id);
  return { deletedId: id };
}
