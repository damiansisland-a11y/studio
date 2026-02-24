'use server';
/**
 * @fileOverview A background generation AI flow for the smartboard.
 *
 * - generateBackground - A function that generates an image based on a prompt.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateBackgroundInputSchema = z.object({
  prompt: z.string().describe('The description of the background to generate.'),
});

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: GenerateBackgroundInputSchema,
    outputSchema: z.string().describe('The data URI of the generated background image.'),
  },
  async (input) => {
    try {
      const { media } = await ai.generate({
        // Using imagen-3 for maximum stability and availability
        model: 'googleai/imagen-3',
        prompt: `A professional, clean, educational background for a classroom smartboard. Topic: ${input.prompt}. High quality, appropriate for a school setting, minimal clutter, artistic but subtle.`,
        config: {
          safetySettings: [
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_ONLY_HIGH',
            },
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_ONLY_HIGH',
            },
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_ONLY_HIGH',
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_ONLY_HIGH',
            },
          ],
        },
      });

      if (!media?.url) {
        throw new Error('No image was generated. The request might have been blocked by safety filters.');
      }

      return media.url;
    } catch (error: any) {
      console.error('AI Background Generation Error:', error);
      throw new Error(error.message || 'Failed to generate background image.');
    }
  }
);

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}
