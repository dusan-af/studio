import SignatureGenerator from '@/components/signature-generator';
import Image from 'next/image';

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col items-center justify-center text-center mb-8 md:mb-12">
        <Image 
          src="https://agentfire.com/wp-content/uploads/2024/05/AgentFire-Logo-Horizontal-Color-205x50-1.png" 
          alt="AgentFire Logo" 
          width={184} 
          height={45} 
          className="mb-4"
          priority
        />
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
