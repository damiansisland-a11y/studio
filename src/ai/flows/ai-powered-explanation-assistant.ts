'use server';
/**
 * @fileOverview An AI assistant that generates helpful visual analogies or explanations based on on-screen elements for a classroom smartboard.
 *
 * - aiPoweredExplanationAssistant - A function that handles the generation of analogies and explanations.
 * - AIPoweredExplanationAssistantInput - The input type for the aiPoweredExplanationAssistant function.
 * - AIPoweredExplanationAssistantOutput - The return type for the aiPoweredExplanationAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AIPoweredExplanationAssistantInputSchema = z.object({
  textElements: z.array(z.string()).describe('An array of text strings currently displayed on the smartboard.'),
  imageElements: z.array(
    z.string().describe("A photo or image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'.")
  ).describe('An array of image data URIs currently displayed on the smartboard.'),
});
export type AIPoweredExplanationAssistantInput = z.infer<typeof AIPoweredExplanationAssistantInputSchema>;

const AIPoweredExplanationAssistantOutputSchema = z.object({
  explanation: z.string().describe('A helpful analogy or explanation generated for the smartboard content.'),
  isHelpful: z.boolean().describe('True if the generated explanation is deemed helpful for students, false otherwise.'),
});
export type AIPoweredExplanationAssistantOutput = z.infer<typeof AIPoweredExplanationAssistantOutputSchema>;

const isExplanationHelpful = ai.defineTool(
  {
    name: 'isExplanationHelpful',
    description: 'Determines if a given explanation or analogy is likely to be helpful and appropriate for students in a classroom setting. Call this tool after generating an explanation to get feedback on its suitability.',
    inputSchema: z.object({
      explanationText: z.string().describe('The explanation or analogy text to be evaluated for helpfulness.'),
    }),
    outputSchema: z.boolean().describe('True if the explanation is helpful, false otherwise.'),
  },
  async (input) => {
    // Placeholder logic: always consider the explanation helpful for now.
    // In a real application, this could involve more sophisticated checks,
    // e.g., checking against a knowledge base of student learning patterns, or integrating with teacher preferences.
    console.log(`Evaluating explanation for helpfulness: "${input.explanationText}"`);
    return true;
  }
);

const explanationPrompt = ai.definePrompt({
  name: 'explanationAssistantPrompt',
  input: { schema: AIPoweredExplanationAssistantInputSchema },
  output: { schema: AIPoweredExplanationAssistantOutputSchema },
  tools: [isExplanationHelpful],
  prompt: `You are an expert teacher and a creative educational assistant for a classroom smartboard.
Your goal is to analyze the provided text and images and generate a helpful and insightful analogy or explanation that enhances student understanding of the topic being presented.
After generating a suitable explanation, you MUST use the 'isExplanationHelpful' tool to verify if your explanation is suitable for students.

Here is the content currently on the smartboard:

Text Elements:
{{#if textElements}}
{{#each textElements}}- {{{this}}}
{{/each}}
{{else}}No text elements provided.
{{/if}}

Image Elements:
{{#if imageElements}}
{{#each imageElements}}
{{media url=this}}
{{/each}}
{{else}}No image elements provided.
{{/if}}

Based on the content, provide a concise and clear analogy or explanation. Once you have the explanation, call the 'isExplanationHelpful' tool with the explanation text to determine its helpfulness. Finally, output the explanation and the result from the tool call.`,
});

const aiPoweredExplanationAssistantFlow = ai.defineFlow(
  {
    name: 'aiPoweredExplanationAssistantFlow',
    inputSchema: AIPoweredExplanationAssistantInputSchema,
    outputSchema: AIPoweredExplanationAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await explanationPrompt(input);
    return output!;
  }
);

export async function aiPoweredExplanationAssistant(input: AIPoweredExplanationAssistantInput): Promise<AIPoweredExplanationAssistantOutput> {
  return aiPoweredExplanationAssistantFlow(input);
}
