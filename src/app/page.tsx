
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Login from "@/components/login";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If auth state is not loading and a user is logged in, redirect to the dashboard.
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);
  
  // While checking auth state, or if a user is found and we are about to redirect,
  // show a loader. This prevents the Login component from flashing unnecessarily.
  if (loading || user) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <Skeleton className="h-96 w-full max-w-md" />
        </div>
    );
  }
  
  // If loading is finished and there's no user, show the login page.
  return (
    <main className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center min-h-screen">
      <Login />
    </main>
  );
}
