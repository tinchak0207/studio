'use client';

import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { Button } from '@/components/ui/button';
import { Eraser, Pen } from 'lucide-react';

interface HandwritingCanvasProps {
  onDrawStateChange: (isDirty: boolean) => void;
}

export interface CanvasHandle {
  getDataUrl: () => string;
  clear: () => void;
}

const HandwritingCanvas = forwardRef<CanvasHandle, HandwritingCanvasProps>(({ onDrawStateChange }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext('2d');
  };
  
  const internalClearCanvas = () => {
    const canvas = canvasRef.current;
    const context = getCanvasContext();
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = 'rgba(255, 255, 255, 0.6)';
      context.fillRect(0, 0, canvas.width, canvas.height);
      setIsDirty(false);
      onDrawStateChange(false);
    }
  };

  useImperativeHandle(ref, () => ({
    getDataUrl: () => {
      return canvasRef.current?.toDataURL('image/png') || '';
    },
    clear: () => {
      internalClearCanvas();
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resizeCanvas = () => {
        const parent = canvas.parentElement;
        if(parent) {
            const { width } = parent.getBoundingClientRect();
            const effectiveWidth = Math.min(width, 512);
            canvas.width = effectiveWidth;
            canvas.height = effectiveWidth * 0.75;
        }
        const context = getCanvasContext();
        if (context) {
            context.lineCap = 'round';
            context.strokeStyle = '#0c0a09';
            context.lineWidth = Math.max(4, canvas.width / 100);
            context.fillStyle = 'rgba(255, 255, 255, 0.6)';
            context.fillRect(0, 0, canvas.width, canvas.height);
        }
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    return () => {
        window.removeEventListener('resize', resizeCanvas);
    }
  }, []);

  const getCoords = (e: MouseEvent | TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    if (e instanceof MouseEvent) {
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    if (e.touches && e.touches[0]) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return null;
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const coords = getCoords(e.nativeEvent);
    if (!coords) return;
    const context = getCanvasContext();
    if (!context) return;
    
    context.beginPath();
    context.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoords(e.nativeEvent);
    if (!coords) return;
    const context = getCanvasContext();
    if (!context) return;
    
    context.lineTo(coords.x, coords.y);
    context.stroke();
    if (!isDirty) {
      setIsDirty(true);
      onDrawStateChange(true);
    }
  };

  const stopDrawing = () => {
    const context = getCanvasContext();
    if (!context) return;
    context.closePath();
    setIsDrawing(false);
  };
  
  return (
    <div className="relative w-full max-w-lg mx-auto rounded-2xl shadow-lg border border-white/30 bg-white/50 backdrop-blur-xl touch-none aspect-[4/3]">
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="absolute top-0 left-0 w-full h-full rounded-2xl"
      />
      <div className="absolute top-2 right-2 flex flex-col gap-2">
        <Button size="icon" variant="ghost" className="text-foreground/60 hover:text-foreground hover:bg-black/10 rounded-full" onClick={internalClearCanvas} disabled={!isDirty} aria-label="清空畫布">
          <Eraser className="h-5 w-5" />
        </Button>
      </div>
       {!isDirty && <div className="absolute inset-0 flex items-center justify-center text-foreground/50 pointer-events-none">
        <div className="flex items-center gap-2 bg-white/30 backdrop-blur-sm px-4 py-2 rounded-full">
            <Pen className="h-5 w-5" />
            <p className="font-body">在此處寫一個漢字</p>
        </div>
      </div>}
    </div>
  );
});

HandwritingCanvas.displayName = 'HandwritingCanvas';
export default HandwritingCanvas;
