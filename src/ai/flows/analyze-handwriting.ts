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
  config: {
    temperature: 0.8,
  },
  prompt: `對以下漢字圖像中的筆跡進行分析，並以繁體中文提供書寫者性格特徵的個人化解讀。

圖像：{{media url=chineseCharacterDataUri}}

請遵循以下風格指南：
- 使用平易近人的語言，使文章更加親切和易於理解。
- 使用簡單和簡單易懂的詞彙，不要使用專業術語。
- 要使用短句，不要使用長句，不要冗長描述，方便閱讀和理解。
- 使用口語化、接地氣、人情味、富有情感等等語調。
- 段落過度要自然、邏輯清晰。不要使用「首先、其次、再次、然後、最後」這些副詞和過渡詞。
- 我文章的受眾是潮流年輕人，請根據讀者群調整語言風格，需要更個性化、網路化的風格。
- 使用具體的例子和生動的故事來闡述觀點，可以提高文章的吸引力。
- 文章中要加入更多具體的例子、生動的描述和感官細節等。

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
