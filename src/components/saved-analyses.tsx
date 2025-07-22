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

  return (
    <>
      <SheetHeader className="mb-4">
        <SheetTitle className="font-headline text-2xl">Saved Analyses</SheetTitle>
        <SheetDescription className="font-body">
          Here are your saved handwriting analyses.
        </SheetDescription>
      </SheetHeader>
      {savedAnalyses.length > 0 && (
         <Button variant="destructive" size="sm" onClick={clearAllAnalyses} className="mb-4 w-full">
            <Trash2 className="mr-2 h-4 w-4" /> Clear All
        </Button>
      )}
      <ScrollArea className="h-[calc(100vh-10rem)] pr-4">
        <div className="space-y-4">
          {savedAnalyses.length > 0 ? (
            savedAnalyses.map((analysis) => (
              <Card key={analysis.id}>
                <CardHeader>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-white border">
                    <Image
                      src={analysis.imageDataUrl}
                      alt="Handwritten character"
                      fill
                      className="object-contain p-2"
                      data-ai-hint="handwriting character"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-body text-sm leading-relaxed whitespace-pre-wrap">{analysis.traits}</p>
                </CardContent>
                <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
                   <span>{new Date(analysis.timestamp).toLocaleString()}</span>
                   <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive h-8 w-8" onClick={() => deleteAnalysis(analysis.id)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete analysis</span>
                   </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-16">
              <p className="font-headline text-lg text-muted-foreground">No Saved Analyses</p>
              <p className="font-body text-sm text-muted-foreground mt-2">
                Your saved analyses will appear here.
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </>
  );
}
