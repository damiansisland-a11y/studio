'use server';
/**
 * @fileOverview Dynamic background generation/selection for the smartboard.
 * 
 * - generateBackground - Generates or selects a high-quality background based on user prompt.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FALLBACK_CATEGORIES = [
  { id: 'park', keywords: 'park trees grass outdoors nature landscape', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop' },
  { id: 'classroom', keywords: 'classroom school education desk empty school room', url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2104&auto=format&fit=crop' },
  { id: 'space', keywords: 'space stars planets galaxy nebula universe', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop' },
  { id: 'lab', keywords: 'science lab chemistry research experiment biology', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'math', keywords: 'mathematics geometry numbers chalk equations', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2070&auto=format&fit=crop' },
  { id: 'city', keywords: 'city street buildings urban architecture', url: 'https://images.unsplash.com/photo-1449156001511-53413197655d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'library', keywords: 'library books knowledge study shelves', url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2180&auto=format&fit=crop' },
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
    console.log(`[AI Flow] Generating dynamic background for: "${input.prompt}"`);

    // 1. Attempt True AI Generation using Imagen 4
    try {
      const { media } = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: `A beautiful, professional, high-quality educational background for a smartboard. The image should be clean, not too busy, and perfect for layering text and annotations over. Topic: ${input.prompt}. Style: Crisp photography, wide angle, bright lighting.`,
      });
      
      if (media?.url) {
        console.log('[AI Flow] Successfully generated new image with Imagen 4.');
        return media.url;
      }
    } catch (e) {
      console.warn('[AI Flow] Imagen 4 generation failed or quota reached. Falling back to Smart Search.', e);
    }

    // 2. Fallback: Smart Categorization using Gemini to pick from high-quality curated stock
    try {
      const response = await ai.generate({
        system: `You are a visual curator for teachers. Analyze the user's lesson topic and select the BEST matching category ID from this list: ${FALLBACK_CATEGORIES.map(c => c.id).join(', ')}. Return ONLY the ID string. If it's a specific nature request like "park with 3 trees", choose "park".`,
        prompt: input.prompt,
      });
      
      const selectedId = response.text.toLowerCase().trim();
      const match = FALLBACK_CATEGORIES.find(c => c.id === selectedId || selectedId.includes(c.id));
      
      if (match) {
        console.log(`[AI Flow] Smart Search matched prompt to category: ${match.id}`);
        return match.url;
      }
    } catch (e) {
      console.error('[AI Flow] Smart Search matching failed:', e);
    }

    // 3. Final Resort: Default Library image
    console.log('[AI Flow] Using default fallback background.');
    return FALLBACK_CATEGORIES[6].url; 
  }
);
