'use client';

import { useRef, useState, useTransition, useEffect } from 'react';
import Image from 'next/image';
import { analyzeHandwriting } from '@/ai/flows/analyze-handwriting';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Sparkles, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import HandwritingCanvas, { type CanvasHandle } from './handwriting-canvas';
import type { Analysis } from '@/lib/types';
import { toPng } from 'html-to-image';
import ResultImage from './result-image';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';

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
  const resultImageRef = useRef<HTMLDivElement>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [lastAnalysisImage, setLastAnalysisImage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isSharing, setIsSharing] = useState(false);
  const { toast } = useToast();
  const [savedAnalyses, setSavedAnalyses] = useLocalStorage<Analysis[]>('chiwrite-analyses', []);
  const [isCanvasDirty, setIsCanvasDirty] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareableImageDataUrl, setShareableImageDataUrl] = useState<string>('');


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

  const generateShareFile = async (): Promise<File> => {
    if (!resultImageRef.current) {
      throw new Error("Result image ref is not available");
    }
    
    // Fetch and embed the font CSS
    const fontCSS = await fetch('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;700&display=swap').then(res => res.text());

    const dataUrl = await toPng(resultImageRef.current, { cacheBust: true, pixelRatio: 2, fontEmbedCSS: fontCSS });
    setShareableImageDataUrl(dataUrl);
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], '字跡洞察.png', { type: blob.type });
  }

  const handleSaveAndShare = async () => {
    if (!analysisResult || !lastAnalysisImage || !resultImageRef.current) return;
    
    setIsSharing(true);
    // 1. Save the analysis
    const newAnalysis: Analysis = {
      id: new Date().toISOString(),
      imageDataUrl: lastAnalysisImage,
      traits: analysisResult,
      timestamp: Date.now(),
    };
    setSavedAnalyses([newAnalysis, ...savedAnalyses]);
    
    // 2. Generate the image for sharing
    try {
        await generateShareFile();
        // 3. Open the share modal
        setIsShareModalOpen(true);
    } catch (error) {
        console.error('生成分享圖片失敗:', error);
        toast({
            title: '操作失敗',
            description: '無法生成分享圖片，請重試。',
            variant: 'destructive',
        });
    } finally {
        setIsSharing(false);
    }
  };
  
  const handleActualShare = async () => {
     try {
        const blob = await(await fetch(shareableImageDataUrl)).blob();
        const file = new File([blob], '字跡洞察.png', { type: blob.type });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                title: '我的字跡洞察',
                text: '看看AI對我寫的字的性格分析！ #字跡洞察',
                files: [file],
            });
        } else {
           throw new Error('Web Share API not supported or file cannot be shared.');
        }
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            return;
        }
        console.warn('Web Share API 失敗，退回至下載:', error);
        // Fallback to download if sharing fails or is not supported
        const a = document.createElement('a');
        a.href = shareableImageDataUrl;
        a.download = '字跡洞察.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
        toast({
            title: '圖片已下載',
            description: '您的瀏覽器不支持直接分享，圖片已為您下載，快去分享吧！',
        });
    }
  }


  const cardBaseClasses = "bg-card shadow-sm";

  return (
    <>
      <div className="w-full max-w-lg space-y-4">
        {/* Hidden component for generating share image */}
        {analysisResult && lastAnalysisImage && (
          <div className="fixed -z-10 -top-[9999px] -left-[9999px]">
            <ResultImage ref={resultImageRef} imageDataUrl={lastAnalysisImage} traits={analysisResult} />
          </div>
        )}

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
            <CardHeader>
                <CardTitle className="text-xl font-semibold text-foreground">
                  你的字跡洞察
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  AI 驅動的性格解讀
                </CardDescription>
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
             <CardFooter>
                 <Button onClick={handleSaveAndShare} disabled={isSharing} className="w-full rounded-lg text-base">
                    {isSharing ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Share2 className="mr-2 h-5 w-5" />}
                    儲存並分享
                </Button>
            </CardFooter>
          </Card>
        )}
      </div>

      <AlertDialog open={isShareModalOpen} onOpenChange={setIsShareModalOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>分享你的字跡洞察</AlertDialogTitle>
            <AlertDialogDescription>
                您的卡片已經儲存好了，轉發圖片邀請朋友來分析字跡。
            </AlertDialogDescription>
            </AlertDialogHeader>
            {shareableImageDataUrl && (
                 <div className="relative aspect-square w-full mx-auto my-4 overflow-hidden rounded-lg bg-gray-100 border">
                    <Image
                    src={shareableImageDataUrl}
                    alt="您的筆跡分析分享圖"
                    fill
                    className="object-contain"
                    />
                </div>
            )}
            <AlertDialogFooter className='sm:justify-between items-center gap-2'>
                <AlertDialogCancel className='w-full mt-0'>取消</AlertDialogCancel>
                <Button onClick={handleActualShare} className="w-full">
                    <Share2 className="mr-2 h-4 w-4" />
                    立即分享
                </Button>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
