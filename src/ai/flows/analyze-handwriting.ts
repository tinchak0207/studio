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
  prompt: `對以下漢字圖像中的筆跡進行分析，並以繁體中文提供書寫者性格特徵的個人化解讀。

圖像：{{media url=chineseCharacterDataUri}}

考慮筆劃的精準度、壓力、傾斜度和整體風格等方面，以推斷個性特徵。專注於筆跡分析中常見的特質，如盡責性、創造力、情感表達和對細節的關注。詳細解釋筆跡的具體元素如何促成所識別的性格特質，並以繁體中文提供說明。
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
