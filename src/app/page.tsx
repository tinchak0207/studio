import HandwritingAnalysis from '@/components/handwriting-analysis';
import Header from '@/components/layout/header';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col items-center p-4 md:p-6">
        <HandwritingAnalysis />
      </main>
    </div>
  );
}
