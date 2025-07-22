'use server';

/**
 * @fileOverview AI-powered handwriting analysis of Chinese characters for personalized character trait interpretation.
 *
 * - analyzeHandwriting - Analyzes handwriting and provides character trait interpretations.
 * - AnalyzeHandwritingInput - The input type for the analyzeHandwriting function.
 * - AnalyzeHandwritingOutput - The return type for the analyzeHandwriting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeHandwritingInputSchema = z.object({
  chineseCharacterDataUri: z
    .string()
    .describe(
      "A data URI of a handwritten Chinese character image, including MIME type and Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeHandwritingInput = z.infer<typeof AnalyzeHandwritingInputSchema>;

const AnalyzeHandwritingOutputSchema = z.object({
  characterTraits: z.string().describe('Personalized interpretation of character traits based on handwriting analysis.'),
});
export type AnalyzeHandwritingOutput = z.infer<typeof AnalyzeHandwritingOutputSchema>;

export async function analyzeHandwriting(input: AnalyzeHandwritingInput): Promise<AnalyzeHandwritingOutput> {
  return analyzeHandwritingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeHandwritingPrompt',
  input: {schema: AnalyzeHandwritingInputSchema},
  output: {schema: AnalyzeHandwritingOutputSchema},
  prompt: `Analyze the handwriting in the following image of a Chinese character and provide a personalized interpretation of the writer's character traits in Chinese.

Image: {{media url=chineseCharacterDataUri}}

Consider aspects such as stroke precision, pressure, slant, and overall style to infer personality characteristics. Focus on traits commonly associated with handwriting analysis, such as conscientiousness, creativity, emotional expressiveness, and attention to detail. Provide a detailed explanation in Chinese of how specific elements of the handwriting contribute to the identified character traits.
`,
});

const analyzeHandwritingFlow = ai.defineFlow(
  {
    name: 'analyzeHandwritingFlow',
    inputSchema: AnalyzeHandwritingInputSchema,
    outputSchema: AnalyzeHandwritingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
