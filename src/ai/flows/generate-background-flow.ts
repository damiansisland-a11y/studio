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
    // We remove the try/catch fallback to ensure the user gets either 
    // their specific image or a clear error message in the UI.
    console.log(`[AI Flow] Generating custom image for prompt: "${input.prompt}"`);

    try {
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
        return media.url;
      }

      throw new Error('The AI model did not return a valid image.');
    } catch (error: any) {
      console.error('[AI Flow] Background generation error:', error);
      throw new Error(error.message || 'Failed to generate custom background image.');
    }
  }
);
