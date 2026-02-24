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
      console.log(`[AI Flow] Generating specific background for: "${input.prompt}"`);

      // Attempt true image generation with Imagen 3
      const { media } = await ai.generate({
        model: 'googleai/imagen-3-fast',
        prompt: `A clean, professional, high-resolution photographic background for an educational smartboard. The image must specifically and accurately depict: ${input.prompt}. The composition should be wide-angle, bright, and have plenty of open space for overlaying text and classroom notes. High quality photography.`,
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
        return media.url;
      }
    } catch (e) {
      console.error('[AI Flow] Generation failed:', e);
    }

    // Fallback to a high-quality neutral nature image if generation fails
    return 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop';
  }
);
