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
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `A professional, clean, educational background for a classroom smartboard. Topic: ${input.prompt}. High quality, appropriate for a school setting.`,
    });

    if (!media?.url) {
      throw new Error('Failed to generate image');
    }

    return media.url;
  }
);

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}
