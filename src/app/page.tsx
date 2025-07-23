import SignatureGenerator from '@/components/signature-generator';
import { Flame } from 'lucide-react';

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col items-center justify-center text-center mb-8 md:mb-12">
        <div className="flex items-center gap-3 mb-2">
           <Flame className="w-10 h-10 text-primary" />
           <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            AgentFire Signature <span className="text-primary">Blaze</span>
           </h1>
        </div>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl">
          Craft your perfect, professional email signature in just a few clicks.
        </p>
      </div>
      
      <SignatureGenerator />

    </main>
  );
}
