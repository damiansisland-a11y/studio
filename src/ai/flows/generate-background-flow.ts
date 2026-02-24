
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

export async function generateBackground(input: { prompt: string }): Promise<string> {
  const { media } = await ai.generate({
    model: 'googleai/imagen-4.0-fast-generate-001',
    prompt: `A professional, clean, educational background for a classroom smartboard. Topic: ${input.prompt}. Ensure high quality and appropriate for school.`,
  });

  if (!media?.url) {
    throw new Error('Failed to generate image');
  }

  return media.url;
}
