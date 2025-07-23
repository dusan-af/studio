import SignatureGenerator from '@/components/signature-generator';
import { auth } from '@/lib/firebase/firebase';

export default function Dashboard() {
  
  return (
     <main className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col items-center justify-center text-center mb-8 md:mb-12">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
          Email Signature Generator
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mt-2">
          Craft your perfect, professional email signature in just a few clicks.
        </p>
      </div>
      
      <SignatureGenerator />

    </main>
  );
}
