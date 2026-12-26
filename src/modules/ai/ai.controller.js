import * as aiService from './ai.service.js';

export async function askAssistant(req, res, next) {
  try {
    const result = await aiService.askHarvestAssistant(req.body.prompt);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
