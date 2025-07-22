'use client';

import { useRef, useState, useTransition, useEffect } from 'react';
import Image from 'next/image';
import { analyzeHandwriting } from '@/ai/flows/analyze-handwriting';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Sparkles, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import HandwritingCanvas, { type CanvasHandle } from './handwriting-canvas';
import type { Analysis } from '@/lib/types';

const analysisSteps = [
  { progress: 15, message: 'Gemini 2.0 正在初始化分析引擎...' },
  { progress: 30, message: '正在掃描筆劃結構...' },
  { progress: 55, message: '正在評估筆壓和傾斜度...' },
  { progress: 75, message: '正在分析字體風格和佈局...' },
  { progress: 90, message: '正在整合分析數據...' },
  { progress: 100, message: '分析完成，正在生成報告...' },
];

export default function HandwritingAnalysis() {
  const canvasRef = useRef<CanvasHandle>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [lastAnalysisImage, setLastAnalysisImage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const [savedAnalyses, setSavedAnalyses] = useLocalStorage<Analysis[]>('chiwrite-analyses', []);
  const [isCanvasDirty, setIsCanvasDirty] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPending && progress < 100) {
      const currentStep = analysisSteps.find(step => progress < step.progress);
      if (currentStep) {
        setProgressMessage(currentStep.message);
      }
      timer = setTimeout(() => {
        setProgress(prev => Math.min(prev + 1, 100)); 
      }, 70); // 70ms * 100 steps = 7 seconds
    }
    return () => clearTimeout(timer);
  }, [isPending, progress]);


  const handleAnalysis = () => {
    const canvasHandle = canvasRef.current;
    if (!canvasHandle || !isCanvasDirty) {
      toast({
        title: '畫布為空',
        description: '請先寫一個字再進行分析。',
        variant: 'destructive',
      });
      return;
    }
    
    setAnalysisResult(null);
    setProgress(0);
    setProgressMessage('');
    const chineseCharacterDataUri = canvasHandle.getDataUrl();
    setLastAnalysisImage(chineseCharacterDataUri);

    startTransition(async () => {
      try {
        const resultPromise = analyzeHandwriting({ chineseCharacterDataUri });
        
        // Let the fake progress run for its full duration for a better feel
        await new Promise(resolve => setTimeout(resolve, 7000));
        
        const result = await resultPromise;

        if (result.characterTraits) {
          setAnalysisResult(result.characterTraits);
        } else {
          throw new Error('分析未返回特徵。');
        }
      } catch (error) {
        console.error(error);
        toast({
          title: '分析失敗',
          description: '無法分析筆跡，請重試。',
          variant: 'destructive',
        });
      } finally {
        setProgress(0); // Reset progress after completion or error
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
      title: '分析已儲存',
      description: '您的筆跡分析已儲存。',
    });
  };

  const cardBaseClasses = "bg-card shadow-sm";

  return (
    <div className="w-full max-w-lg space-y-4">
      <HandwritingCanvas ref={canvasRef} onDrawStateChange={setIsCanvasDirty} />

      <div className="px-4">
        <Button onClick={handleAnalysis} disabled={isPending || !isCanvasDirty} size="lg" className="w-full text-lg rounded-lg">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              分析中...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              分析筆跡
            </>
          )}
        </Button>
      </div>
      
      {isPending && (
         <Card className={`${cardBaseClasses} w-full`}>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-foreground">Gemini 2.0 正在分析</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-center">
               <Progress value={progress} className="w-full" />
               <p className="text-sm text-muted-foreground h-5">{progressMessage}</p>
            </CardContent>
          </Card>
      )}

      {analysisResult && !isPending && (
        <Card className={`${cardBaseClasses} w-full animate-in fade-in-50 duration-500`}>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-semibold text-foreground">
                你的字跡洞察
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                AI 驅動的性格解讀
              </CardDescription>
            </div>
            <Button onClick={saveAnalysis} variant="ghost" size="icon" className="text-primary hover:bg-primary/10 rounded-full">
              <Save className="h-5 w-5" />
              <span className="sr-only">儲存分析</span>
            </Button>
          </CardHeader>
          <CardContent>
            {lastAnalysisImage && (
              <div className="relative aspect-square w-full max-w-[200px] mx-auto mb-4 overflow-hidden rounded-lg bg-gray-100 border">
                <Image
                  src={lastAnalysisImage}
                  alt="您分析過的筆跡"
                  fill
                  className="object-contain p-2"
                  data-ai-hint="handwriting character"
                />
              </div>
            )}
            <p className="font-body text-base leading-relaxed whitespace-pre-wrap text-foreground/90" style={{ fontFamily: "'Noto Serif TC', serif" }}>{analysisResult}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
