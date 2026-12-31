import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { Batch } from '../batch/batch.model.js';
import { Crop } from '../crop/crop.model.js';

function getGeminiClient() {
  if (!env.geminiApiKey || env.geminiApiKey === 'your_gemini_api_key') {
    const err = new Error('Gemini AI is not configured on the server');
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

export async function askHarvestAssistant(prompt) {
  if (!prompt || !String(prompt).trim()) {
    const err = new Error('Please enter a question for the Harvest Assistant');
    err.statusCode = 400;
    throw err;
  }

  const [openBatches, activeCrops] = await Promise.all([
    Batch.find({ status: 'open', availableKg: { $gt: 0 } })
      .sort({ harvestDate: 1 })
      .limit(20)
      .select('title cropName category district harvestDate availableKg pricePerKg minOrderKg deliveryCharge farmName')
      .lean(),
    Crop.find({ isActive: true }).select('name category season').lean(),
  ]);

  const contextData = {
    availableBatches: openBatches.map((b) => ({
      id: b._id,
      title: b.title,
      crop: b.cropName,
      category: b.category,
      district: b.district,
      harvestDate: new Date(b.harvestDate).toISOString().split('T')[0],
      availableKg: b.availableKg,
      pricePerKgBDT: b.pricePerKg,
      minOrderKg: b.minOrderKg,
      deliveryChargeBDT: b.deliveryCharge,
      farmName: b.farmName,
    })),
    activeCrops,
  };

  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Platform live inventory data (JSON):\n${JSON.stringify(contextData)}\n\nBuyer Question: ${String(prompt).trim()}`,
      config: {
        systemInstruction:
          'You are KrishiHaat Harvest Assistant, a friendly and helpful Bangladeshi farm-to-home produce advisor. ' +
          'Reply in the same language the user writes in (Bengali/Bangla if they ask in Bangla or Banglish, otherwise English). ' +
          'Answer the buyer concisely using ONLY the live KrishiHaat batches and crops provided in the context. ' +
          'When recommending batches, mention the batch title, farm name, district, price per kg (BDT), available kg, and expected harvest date. ' +
          'If no matching batch is available right now, politely let the buyer know and suggest closely related available crops. Stay strictly on topic about KrishiHaat and Bangladeshi agricultural produce.',
      },
    });

    return {
      reply: response.text || 'Sorry, I could not generate a response right now.',
    };
  } catch (error) {
    const err = new Error(
      'The AI assistant is temporarily busy or reached its free-tier limit. Please try again in a moment.'
    );
    err.statusCode = 503;
    throw err;
  }
}

export async function generateBatchDescription({ cropName, district, keywords }) {
  if (!cropName || !district) {
    const err = new Error('Crop name and district are required');
    err.statusCode = 400;
    throw err;
  }

  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Write a concise, trustworthy 2-3 sentence harvest batch description for a Bangladeshi farm pre-order listing.\nCrop: ${cropName}\nDistrict: ${district}\nHighlights: ${keywords || 'freshly harvested, chemical-free, farm-to-home packaging'}`,
      config: {
        systemInstruction:
          'You write clear, honest agricultural product descriptions for Bangladeshi farmer cooperatives on KrishiHaat. Keep it under 60 words and avoid exaggerated claims.',
      },
    });

    return {
      description: response.text?.trim() || '',
    };
  } catch (error) {
    const err = new Error(
      'Unable to generate batch description right now. Please write it manually or try again.'
    );
    err.statusCode = 503;
    throw err;
  }
}
