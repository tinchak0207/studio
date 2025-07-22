'use client';

import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent } from '@/components/ui/sheet';
import { BookMarked } from 'lucide-react';
import SavedAnalyses from '@/components/saved-analyses';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between bg-background/80 px-4 backdrop-blur-lg md:px-6">
      <h1 className="text-2xl font-bold md:text-3xl">
        <span className="text-primary">字跡</span>洞察
      </h1>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="secondary" className="rounded-full">
            <BookMarked className="h-5 w-5 md:mr-2" />
            <span className="hidden md:inline">已儲存的分析</span>
          </Button>
        </SheetTrigger>
        <SheetContent className="bg-background/95 backdrop-blur-lg">
          <SavedAnalyses />
        </SheetContent>
      </Sheet>
    </header>
  );
}
