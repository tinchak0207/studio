'use client';

import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent } from '@/components/ui/sheet';
import { BookMarked } from 'lucide-react';
import SavedAnalyses from '@/components/saved-analyses';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <h1 className="font-headline text-2xl font-bold md:text-3xl">
        <span className="text-primary">ChiWrite</span> Insights
      </h1>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon">
            <BookMarked className="h-5 w-5" />
            <span className="sr-only">View Saved Analyses</span>
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SavedAnalyses />
        </SheetContent>
      </Sheet>
    </header>
  );
}
