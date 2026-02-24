'use server';
/**
 * @fileOverview Dynamic background generation for the smartboard.
 * 
 * - generateBackground - Generates a specific background based on a user prompt.
 * Uses Imagen-3 for generation with a smart keyword-based stock fallback.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: z.object({ prompt: z.string() }),
    outputSchema: z.string().describe('The URL of the generated or retrieved image.'),
  },
  async (input) => {
    console.log(`[AI Flow] Background request for: "${input.prompt}"`);

    // Step 1: Attempt True AI Generation with Imagen
    try {
      console.log('[AI Flow] Attempting Imagen-3 generation...');
      const response = await ai.generate({
        model: 'googleai/imagen-3',
        prompt: `A high-quality, professional, realistic, high-resolution photograph for an educational smartboard. The image must specifically and accurately depict: ${input.prompt}. Wide-angle, bright composition with plenty of open space for overlaying text. Cinematic lighting, realistic photography.`,
        config: {
          safetySettings: [
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          ],
        },
      });
      
      if (response.media?.url) {
        console.log('[AI Flow] Success: Imagen generation complete.');
        return response.media.url;
      }
    } catch (e) {
      console.warn('[AI Flow] Imagen generation failed or unavailable. Switching to Smart Search fallback.', e);
    }

    // Step 2: Smart Search Fallback (Highly specific and free)
    // Uses Gemini to pick the best keyword for a stock photo match
    try {
      console.log('[AI Flow] Running Gemini Smart Search matching...');
      const { text } = await ai.generate({
        prompt: `The user needs a background image for a classroom board depicting: "${input.prompt}". 
        Extract a single, highly descriptive search keyword or short phrase (max 2 words) that would best find a high-quality stock photo for this subject.
        Respond with ONLY the keyword(s), nothing else.`,
      });
      
      const keyword = text.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      const seed = Math.floor(Math.random() * 1000000);
      
      // Using LoremFlickr for reliable, keyword-based, specific stock images
      const stockUrl = `https://loremflickr.com/1920/1080/${keyword}?lock=${seed}`;
      
      console.log(`[AI Flow] Returning smart match for "${keyword}": ${stockUrl}`);
      return stockUrl;
    } catch (error: any) {
      console.error('[AI Flow] Critical failure in background flow:', error);
      throw new Error(error.message || 'Failed to generate background image.');
    }
  }
);
