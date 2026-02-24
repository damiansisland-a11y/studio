'use server';
/**
 * @fileOverview A background discovery AI flow for the smartboard.
 *
 * - generateBackground - A function that finds a suitable high-quality educational background based on a prompt.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const STOCK_BACKGROUNDS = [
  { id: 'lab', keywords: 'science laboratory chemistry lab experiments beaker test tubes medicine biology pharmacy research', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'space', keywords: 'space galaxy stars planets nebula cosmos universe astronomy rocket satellite astronauts milky way', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop' },
  { id: 'nature', keywords: 'forest nature woods trees green jungle park environment biology leaves wildlife plants outdoors', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop' },
  { id: 'history', keywords: 'history ancient rome ruins greece columns archeology civilization egypt pyramid colosseum artifacts', url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1996&auto=format&fit=crop' },
  { id: 'math', keywords: 'mathematics chalkboard formulas geometry numbers physics equations algebra calculus trigonometry math', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2070&auto=format&fit=crop' },
  { id: 'library', keywords: 'library books reading study bookshelf knowledge literature English writing education school university', url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2180&auto=format&fit=crop' },
  { id: 'ocean', keywords: 'underwater ocean coral fish marine life sea water blue reef sharks scuba diving biology', url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070&auto=format&fit=crop' },
  { id: 'art', keywords: 'art studio painting museum gallery creativity brush palette drawing colors sketches creative', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=2071&auto=format&fit=crop' },
  { id: 'tech', keywords: 'technology coding computer software digital circuit hardware internet future robots artificial intelligence', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop' },
  { id: 'music', keywords: 'music notes instruments piano guitar symphony sound orchestra recording studio composer', url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'city', keywords: 'city skyline architecture urban buildings street geography travel map world locations', url: 'https://images.unsplash.com/photo-1449156001511-53413197655d?q=80&w=2070&auto=format&fit=crop' },
  { id: 'mountains', keywords: 'mountains snow peak landscape alps nature climbing hiking geography summit glaciers', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop' }
];

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: z.object({ prompt: z.string() }),
    outputSchema: z.string().describe('The URL of the background image.'),
  },
  async (input) => {
    console.log(`[AI Flow] Smart searching for background: "${input.prompt}"`);
    
    try {
      const response = await ai.generate({
        system: `You are an educational background selector for a classroom smartboard. 
        Your task is to match the user's request to the absolute BEST category ID from the provided list.
        
        Available Categories:
        ${STOCK_BACKGROUNDS.map(bg => `- ${bg.id}: ${bg.keywords}`).join('\n')}
        
        Selection Guidelines:
        1. Analyze the user's topic or request.
        2. Pick the ID that is most conceptually related.
        3. If the request is a specific subject (e.g., "calculus"), pick the corresponding category (e.g., "math").
        4. If the request is generic or doesn't match well, default to 'library'.
        
        You MUST respond in JSON format matching the schema provided.`,
        prompt: `User is teaching a lesson about: "${input.prompt}". Which background ID is best?`,
        output: {
          schema: z.object({
            selectedId: z.string().describe('The ID of the chosen category (must be one of the listed IDs)'),
            matchReason: z.string().describe('Brief reason for this selection')
          })
        }
      });
      
      const result = response.output;
      if (result && result.selectedId) {
        const match = STOCK_BACKGROUNDS.find(bg => bg.id.toLowerCase() === result.selectedId.toLowerCase());
        if (match) {
          console.log(`[AI Flow] MATCH FOUND: ${match.id}. Reason: ${result.matchReason}`);
          return match.url;
        }
        console.log(`[AI Flow] AI returned ID "${result.selectedId}" but it wasn't in our list.`);
      }
    } catch (e) {
      console.error('[AI Flow] Smart Search Error:', e);
    }

    // Default fallback to Library (index 5)
    console.log('[AI Flow] Falling back to default library image.');
    return STOCK_BACKGROUNDS[5].url; 
  }
);

export async function generateBackground(input: { prompt: string }): Promise<string> {
  return generateBackgroundFlow(input);
}
