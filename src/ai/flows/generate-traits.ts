'use server';

/**
 * @fileOverview Generates personalized character traits based on handwriting analysis.
 *
 * - generateTraits - A function that generates character traits based on handwriting analysis results.
 * - GenerateTraitsInput - The input type for the generateTraits function.
 * - GenerateTraitsOutput - The return type for the generateTraits function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTraitsInputSchema = z.object({
  analysisResults: z
    .string()
    .describe("The handwriting analysis results of the inputted Chinese characters."),
});
export type GenerateTraitsInput = z.infer<typeof GenerateTraitsInputSchema>;

const GenerateTraitsOutputSchema = z.object({
  characterTraits: z
    .string()
    .describe("A personalized interpretation of the user's character traits based on the handwriting analysis."),
});
export type GenerateTraitsOutput = z.infer<typeof GenerateTraitsOutputSchema>;

export async function generateTraits(input: GenerateTraitsInput): Promise<GenerateTraitsOutput> {
  return generateTraitsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTraitsPrompt',
  input: {schema: GenerateTraitsInputSchema},
  output: {schema: GenerateTraitsOutputSchema},
  prompt: `You are an AI expert in handwriting analysis and character traits.

  Based on the handwriting analysis results provided, generate a personalized interpretation of the user's character traits.
  Be insightful and provide detailed explanations.

  Handwriting Analysis Results: {{{analysisResults}}}
  `,
});

const generateTraitsFlow = ai.defineFlow(
  {
    name: 'generateTraitsFlow',
    inputSchema: GenerateTraitsInputSchema,
    outputSchema: GenerateTraitsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
