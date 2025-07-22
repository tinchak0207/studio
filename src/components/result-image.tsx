'use client';

import { forwardRef } from 'react';
import Image from 'next/image';

interface ResultImageProps {
  imageDataUrl: string;
  traits: string;
}

const ResultImage = forwardRef<HTMLDivElement, ResultImageProps>(({ imageDataUrl, traits }, ref) => {
  return (
    <div
      ref={ref}
      className="flex flex-col items-center justify-center p-8 bg-background text-foreground"
      style={{ width: 1080, height: 1080 }}
    >
        <div className="flex flex-col items-center justify-center w-full h-full border-4 border-primary rounded-3xl p-12">
            
            <h1 className="text-6xl font-bold mb-6" style={{ fontFamily: "'Noto Serif TC', serif" }}>
                <span className="text-primary">字跡</span>洞察
            </h1>
            
            <p className="text-3xl text-muted-foreground mb-10" style={{ fontFamily: "'Noto Serif TC', serif" }}>AI 驅動的性格解讀</p>
            
            <div className="w-[400px] h-[400px] relative mb-8 border-2 border-border bg-white rounded-2xl shadow-lg">
                <Image
                    src={imageDataUrl}
                    alt="Handwritten character"
                    fill
                    className="object-contain p-4"
                />
            </div>
            
            <div className="w-full text-center text-3xl leading-relaxed max-w-4xl px-4">
                <p className="whitespace-pre-wrap" style={{ fontFamily: "'Noto Serif TC', serif" }}>{traits}</p>
            </div>

            <div className="mt-auto pt-8 text-center text-muted-foreground text-2xl" style={{ fontFamily: "'Noto Serif TC', serif" }}>
                <p>在 bit.ly/HandwritingAnalysis 上分析您的筆跡</p>
            </div>
        </div>
    </div>
  );
});

ResultImage.displayName = 'ResultImage';
export default ResultImage;
