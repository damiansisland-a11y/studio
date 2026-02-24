'use server';
/**
 * @fileOverview A background generation and discovery AI flow for the smartboard.
 *
 * - generateBackground - A function that attempts to generate or find a suitable background.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateBackgroundInputSchema = z.object({
  prompt: z.string().describe('The description of the background to generate or find.'),
});

/**
 * Curated list of high-quality educational stock images to use as fallbacks or free options.
 */
const STOCK_BACKGROUNDS = [
  { keywords: 'science laboratory chemistry lab', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'space galaxy stars planets', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop' },
  { keywords: 'forest nature woods trees', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop' },
  { keywords: 'history ancient rome ruins greece', url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1996&auto=format&fit=crop' },
  { keywords: 'mathematics chalkboard formulas geometry', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'library books reading study', url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2180&auto=format&fit=crop' },
  { keywords: 'underwater ocean coral fish', url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'art studio painting museum', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=2071&auto=format&fit=crop' }
];

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: GenerateBackgroundInputSchema,
    outputSchema: z.string().describe('The URL of the background image.'),
  },
  async (input) => {
    console.log(`[AI Flow] Processing background request for: "${input.prompt}"`);
    
    // 1. First, try to use Gemini to pick the best stock image (FREE way)
    // This is fast and always works without generation quota issues.
    try {
      const { text } = await ai.generate({
        prompt: `You are an educational designer. Based on the user's prompt: "${input.prompt}", pick the best category from this list:
        ${STOCK_BACKGROUNDS.map((bg, i) => `${i}: ${bg.keywords}`).join('\n')}
        Return ONLY the number of the best match. If none match well, return 0.`,
      });
      
      const index = parseInt(text.trim());
      if (!isNaN(index) && STOCK_BACKGROUNDS[index]) {
        console.log(`[AI Flow] Found matching stock background: ${STOCK_BACKGROUNDS[index].keywords}`);
        return STOCK_BACKGROUNDS[index].url;
      }
    } catch (e) {
      console.warn('[AI Flow] Smart Search failed, trying generation...', e);
    }

    // 2. Fallback to Imagen Generation (if enabled)
    try {
      const { media } = await ai.generate({
        model: 'googleai/imagen-3',
        prompt: `A professional, clean, educational background for a classroom smartboard. Topic: ${input.prompt}. High quality, appropriate for a school setting.`,
      });

      if (media?.url) {
        return media.url;
      }
    } catch (error: any) {
      console.error('[AI Flow] Generation Error:', error.message);
    }

    // 3. Final safety fallback: Return a clean neutral background
    return STOCK_BACKGROUNDS[5].url; // Library fallback
  }
);

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}
