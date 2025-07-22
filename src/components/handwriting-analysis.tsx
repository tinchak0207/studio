'use client';

import { useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { analyzeHandwriting } from '@/ai/flows/analyze-handwriting';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Sparkles, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import HandwritingCanvas, { type CanvasHandle } from './handwriting-canvas';
import type { Analysis } from '@/lib/types';

export default function HandwritingAnalysis() {
  const canvasRef = useRef<CanvasHandle>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [lastAnalysisImage, setLastAnalysisImage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const [savedAnalyses, setSavedAnalyses] = useLocalStorage<Analysis[]>('chiwrite-analyses', []);
  const [isCanvasDirty, setIsCanvasDirty] = useState(false);

  const handleAnalysis = () => {
    const canvasHandle = canvasRef.current;
    if (!canvasHandle || !isCanvasDirty) {
      toast({
        title: 'Empty Canvas',
        description: 'Please write a character before analyzing.',
        variant: 'destructive',
      });
      return;
    }

    setAnalysisResult(null);
    const chineseCharacterDataUri = canvasHandle.getDataUrl();
    setLastAnalysisImage(chineseCharacterDataUri);

    startTransition(async () => {
      try {
        const result = await analyzeHandwriting({ chineseCharacterDataUri });
        if (result.characterTraits) {
          setAnalysisResult(result.characterTraits);
        } else {
          throw new Error('Analysis did not return traits.');
        }
      } catch (error) {
        console.error(error);
        toast({
          title: 'Analysis Failed',
          description: 'Could not analyze handwriting. Please try again.',
          variant: 'destructive',
        });
      }
    });
  };

  const saveAnalysis = () => {
    if (!analysisResult || !lastAnalysisImage) return;
    
    const newAnalysis: Analysis = {
      id: new Date().toISOString(),
      imageDataUrl: lastAnalysisImage,
      traits: analysisResult,
      timestamp: Date.now(),
    };
    setSavedAnalyses([newAnalysis, ...savedAnalyses]);
    toast({
      title: 'Analysis Saved',
      description: 'Your handwriting analysis has been saved.',
    });
  };

  return (
    <div className="w-full max-w-lg space-y-6">
      <HandwritingCanvas ref={canvasRef} onDrawStateChange={setIsCanvasDirty} />

      <div className="flex justify-center">
        <Button onClick={handleAnalysis} disabled={isPending || !isCanvasDirty} size="lg" className="font-headline text-lg">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              Analyze Handwriting
            </>
          )}
        </Button>
      </div>

      {isPending && (
         <Card className="w-full animate-pulse">
            <CardHeader>
              <div className="h-8 w-1/3 rounded bg-muted"></div>
              <div className="h-4 w-1/2 rounded bg-muted mt-2"></div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-4 w-full rounded bg-muted"></div>
              <div className="h-4 w-full rounded bg-muted"></div>
              <div className="h-4 w-4/5 rounded bg-muted"></div>
            </CardContent>
          </Card>
      )}

      {analysisResult && !isPending && (
        <Card className="w-full animate-in fade-in-50 duration-500">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary flex items-center justify-between">
              Your ChiWrite Insight
              <Button onClick={saveAnalysis} variant="ghost" size="icon">
                <Save className="h-5 w-5 text-accent" />
                <span className="sr-only">Save Analysis</span>
              </Button>
            </CardTitle>
            <CardDescription className="font-body italic text-accent-foreground">
              An AI-powered interpretation of your character.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {lastAnalysisImage && (
              <div className="relative aspect-[4/3] w-full max-w-[200px] mx-auto mb-4 overflow-hidden rounded-md bg-white border shadow-sm">
                <Image
                  src={lastAnalysisImage}
                  alt="Your analyzed handwriting"
                  fill
                  className="object-contain p-2"
                  data-ai-hint="handwriting character"
                />
              </div>
            )}
            <p className="font-body text-base leading-relaxed whitespace-pre-wrap">{analysisResult}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
