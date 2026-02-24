'use server';
/**
 * @fileOverview Dynamic background generation for the smartboard using Imagen.
 * 
 * - generateBackground - Generates a high-quality, specific background based on a user prompt.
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
    outputSchema: z.string().describe('The URL of the generated image.'),
  },
  async (input) => {
    try {
      console.log(`[AI Flow] Starting generation for: "${input.prompt}"`);

      // Using imagen-3 for more accurate and specific image generation
      const { media } = await ai.generate({
        model: 'googleai/imagen-3',
        prompt: `A clean, professional, high-resolution photographic background for an educational smartboard. The image must specifically and accurately depict: ${input.prompt}. The composition should be wide-angle, bright, and have plenty of open space for overlaying text and classroom notes. High quality, realistic photography.`,
        config: {
          safetySettings: [
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          ],
        },
      });
      
      if (media?.url) {
        console.log(`[AI Flow] Successfully generated image URL`);
        return media.url;
      }

      throw new Error('No media URL returned from model');
    } catch (e) {
      console.error('[AI Flow] Generation failed:', e);
      // If generation fails, we return a neutral high-quality placeholder rather than a hardcoded nature image
      // This ensures we aren't "stuck" on a specific theme if quotas are hit
      return 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop';
    }
  }
);
