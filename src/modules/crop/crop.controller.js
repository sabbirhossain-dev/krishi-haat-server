import * as cropService from './crop.service.js';

export async function getCrops(req, res, next) {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const crops = await cropService.listCrops({ activeOnly });
    res.json({ success: true, data: crops });
  } catch (error) {
    next(error);
  }
}

export async function createCrop(req, res, next) {
  try {
    const crop = await cropService.createCrop(req.body);
    res.status(201).json({
      success: true,
      message: 'Crop created successfully',
      data: crop,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCrop(req, res, next) {
  try {
    const crop = await cropService.updateCrop(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Crop updated successfully',
      data: crop,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCrop(req, res, next) {
  try {
    const result = await cropService.deleteCrop(req.params.id);
    res.json({
      success: true,
      message: 'Crop deleted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
