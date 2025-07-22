'use client';

import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent } from '@/components/ui/sheet';
import { BookMarked } from 'lucide-react';
import SavedAnalyses from '@/components/saved-analyses';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/10 bg-black/30 px-4 backdrop-blur-lg md:px-6">
      <h1 className="font-headline text-2xl font-bold md:text-3xl">
        <span className="text-primary">字跡</span>洞察
      </h1>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="bg-white/10 hover:bg-white/20 border-white/20">
            <BookMarked className="h-5 w-5" />
            <span className="sr-only">查看已儲存的分析</span>
          </Button>
        </SheetTrigger>
        <SheetContent className="bg-stone-900/90 backdrop-blur-lg border-l border-white/20">
          <SavedAnalyses />
        </SheetContent>
      </Sheet>
    </header>
  );
}
