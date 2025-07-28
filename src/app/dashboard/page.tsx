
"use client";

import SignatureGenerator from '@/components/signature-generator';
import { useRequireAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { user, loading } = useRequireAuth();

  // The AuthProvider now handles the initial loading state.
  // We still show a skeleton if useRequireAuth is running its checks,
  // or if there's no user (which means a redirect is imminent).
  if (loading || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
         <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 container mx-auto px-4 py-8 md:py-12">
            <div className="lg:col-span-2 space-y-6">
                <Skeleton className="h-[300px] w-full" />
                <Skeleton className="h-[400px] w-full" />
            </div>
              <div className="lg:col-span-3 space-y-6">
                <Skeleton className="h-[400px] w-full" />
                <Skeleton className="h-[400px] w-full" />
            </div>
        </div>
      </div>
    )
  }
  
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
