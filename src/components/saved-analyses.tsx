'use client';

import Image from 'next/image';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Analysis } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Trash2 } from 'lucide-react';

export default function SavedAnalyses() {
  const [savedAnalyses, setSavedAnalyses] = useLocalStorage<Analysis[]>('chiwrite-analyses', []);

  const deleteAnalysis = (id: string) => {
    setSavedAnalyses(savedAnalyses.filter(analysis => analysis.id !== id));
  };

  const clearAllAnalyses = () => {
    setSavedAnalyses([]);
  };

  const cardBaseClasses = "bg-card shadow-sm";

  return (
    <>
      <SheetHeader className="mb-4">
        <SheetTitle className="text-2xl font-semibold text-primary">已儲存的分析</SheetTitle>
        <SheetDescription className="text-muted-foreground">
          這是您儲存的筆跡分析。
        </SheetDescription>
      </SheetHeader>
      {savedAnalyses.length > 0 && (
         <Button variant="destructive" size="sm" onClick={clearAllAnalyses} className="mb-4 w-full rounded-lg">
            <Trash2 className="mr-2 h-4 w-4" /> 全部清除
        </Button>
      )}
      <ScrollArea className="h-[calc(100vh-10rem)] pr-4 -mr-6">
        <div className="space-y-4">
          {savedAnalyses.length > 0 ? (
            savedAnalyses.map((analysis) => (
              <Card key={analysis.id} className={cardBaseClasses}>
                <CardHeader>
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100 border">
                    <Image
                      src={analysis.imageDataUrl}
                      alt="手寫漢字"
                      fill
                      className="object-contain p-2"
                      data-ai-hint="handwriting character"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-body text-sm leading-relaxed whitespace-pre-wrap text-foreground/90" style={{ fontFamily: "'Noto Serif TC', serif" }}>{analysis.traits}</p>
                </CardContent>
                <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
                   <span>{new Date(analysis.timestamp).toLocaleString()}</span>
                   <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive h-8 w-8 hover:bg-destructive/10 rounded-full" onClick={() => deleteAnalysis(analysis.id)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">刪除分析</span>
                   </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-16">
              <p className="text-lg text-muted-foreground">沒有已儲存的分析</p>
              <p className="text-sm text-muted-foreground mt-2" style={{ fontFamily: "'Noto Serif TC', serif" }}>
                您儲存的分析將顯示在此處。
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </>
  );
}
