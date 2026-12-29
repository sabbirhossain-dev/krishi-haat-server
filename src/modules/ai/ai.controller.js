import * as aiService from './ai.service.js';

export async function askAssistant(req, res, next) {
  try {
    const result = await aiService.askHarvestAssistant(req.body.prompt);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function describeBatch(req, res, next) {
  try {
    const result = await aiService.generateBatchDescription(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
