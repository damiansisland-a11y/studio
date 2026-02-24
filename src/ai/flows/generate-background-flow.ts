'use server';
/**
 * @fileOverview Dynamic background generation/selection for the smartboard.
 * 
 * - generateBackground - Generates or selects a high-quality background based on user prompt.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FALLBACK_CATEGORIES = [
  { id: 'park', keywords: 'park trees grass outdoors nature landscape forest', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop' },
  { id: 'classroom', keywords: 'classroom school education desk empty school room', url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2104&auto=format&fit=crop' },
  { id: 'space', keywords: 'space stars planets galaxy nebula universe planets', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop' },
  { id: 'lab', keywords: 'science lab chemistry research experiment biology microscope', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'math', keywords: 'mathematics geometry numbers chalk equations chalkboard', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2070&auto=format&fit=crop' },
  { id: 'city', keywords: 'city street buildings urban architecture skyscraper', url: 'https://images.unsplash.com/photo-1449156001511-53413197655d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'art', keywords: 'art painting colors creativity studio gallery', url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=2080&auto=format&fit=crop' },
];

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: z.object({ prompt: z.string() }),
    outputSchema: z.string().describe('The URL of the generated or selected background image.'),
  },
  async (input) => {
    console.log(`[AI Flow] Processing background request for: "${input.prompt}"`);

    // 1. Primary: Attempt True Image Generation (Imagen 3)
    try {
      const { media } = await ai.generate({
        model: 'googleai/imagen-3-fast',
        prompt: `A beautiful, professional, wide-angle educational background for a classroom smartboard. Topic: ${input.prompt}. The image should be clear, bright, and photographic, with plenty of empty space for layering text and annotations. High resolution photography.`,
      });
      
      if (media?.url) {
        console.log('[AI Flow] Successfully generated custom image.');
        return media.url;
      }
    } catch (e) {
      console.warn('[AI Flow] Custom generation failed. Using Smart Search.', e);
    }

    // 2. Secondary: Smart Categorization via Gemini (Free & Reliable)
    try {
      const response = await ai.generate({
        output: {
          schema: z.object({
            categoryId: z.string().describe('The ID of the category that best matches the prompt')
          })
        },
        system: `You are a visual expert for teachers. Match the user's prompt to the BEST category ID. 
        Available IDs: ${FALLBACK_CATEGORIES.map(c => c.id).join(', ')}.
        If the prompt is about nature or outdoors, use "park". 
        If it's about numbers or equations, use "math".
        Be decisive.`,
        prompt: input.prompt,
      });
      
      const selectedId = response.output?.categoryId?.toLowerCase().trim();
      const match = FALLBACK_CATEGORIES.find(c => c.id === selectedId);
      
      if (match) {
        console.log(`[AI Flow] Smart Search matched prompt to: ${match.id}`);
        return match.url;
      }
    } catch (e) {
      console.error('[AI Flow] Smart Search matching failed:', e);
    }

    // 3. Last Resort: Pick based on simple keyword if AI fails to parse
    const promptLower = input.prompt.toLowerCase();
    for (const cat of FALLBACK_CATEGORIES) {
      if (promptLower.includes(cat.id)) {
        return cat.url;
      }
    }

    // 4. Default: Return a clean, neutral background instead of the first library image
    console.log('[AI Flow] Using default neutral fallback.');
    return FALLBACK_CATEGORIES[0].url; // Default to 'Park' (nature) which is more versatile
  }
);
