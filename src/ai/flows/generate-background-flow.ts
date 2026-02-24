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
  { keywords: 'science laboratory chemistry lab experiments beaker test tubes', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'space galaxy stars planets nebula cosmos universe', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop' },
  { keywords: 'forest nature woods trees green jungle park environment', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop' },
  { keywords: 'history ancient rome ruins greece columns archeology civilization', url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1996&auto=format&fit=crop' },
  { keywords: 'mathematics chalkboard formulas geometry numbers physics equations', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'library books reading study bookshelf knowledge literature', url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2180&auto=format&fit=crop' },
  { keywords: 'underwater ocean coral fish marine life sea water blue', url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'art studio painting museum gallery creativity brush palette', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=2071&auto=format&fit=crop' },
  { keywords: 'technology coding computer software digital circuit hardware', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop' },
  { keywords: 'music notes instruments piano guitar symphony sound', url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop' }
];

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: GenerateBackgroundInputSchema,
    outputSchema: z.string().describe('The URL of the background image.'),
  },
  async (input) => {
    console.log(`[AI Flow] Processing background request for: "${input.prompt}"`);
    
    // 1. First, try AI Smart Search with structured output
    try {
      const response = await ai.generate({
        prompt: `You are an educational designer. Based on the user's prompt: "${input.prompt}", 
        identify the most relevant category from the list below.
        
        Categories:
        ${STOCK_BACKGROUNDS.map((bg, i) => `${i}: ${bg.keywords}`).join('\n')}
        
        Select the index of the best match. If there is no clear match, select the library (index 5).`,
        output: {
          schema: z.object({
            selectedIndex: z.number().describe('The index of the chosen category'),
            reasoning: z.string().describe('Brief explanation for the choice'),
            confidence: z.number().min(0).max(1).describe('Confidence score')
          })
        }
      });
      
      const result = response.output;
      if (result && result.confidence > 0.3 && STOCK_BACKGROUNDS[result.selectedIndex]) {
        console.log(`[AI Flow] Smart Search selected index ${result.selectedIndex} (${STOCK_BACKGROUNDS[result.selectedIndex].keywords}) because: ${result.reasoning}`);
        return STOCK_BACKGROUNDS[result.selectedIndex].url;
      }
    } catch (e) {
      console.warn('[AI Flow] Smart Search failed, trying image generation...', e);
    }

    // 2. Fallback to Imagen Generation
    try {
      const { media } = await ai.generate({
        model: 'googleai/imagen-3',
        prompt: `A professional, clean, minimalist educational background for a classroom smartboard. Topic: ${input.prompt}. High resolution, 4k, appropriate for a school setting.`,
      });

      if (media?.url) {
        console.log('[AI Flow] Imagen 3 generated a new background successfully');
        return media.url;
      }
    } catch (error: any) {
      console.error('[AI Flow] Generation Error:', error.message);
    }

    // 3. Final safety fallback: Return the library image
    console.log('[AI Flow] All methods failed or low confidence, using library default.');
    return STOCK_BACKGROUNDS[5].url; 
  }
);

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}
