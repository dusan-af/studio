"use client";

import Login from "@/components/login";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If loading is false and a user exists, we can safely redirect.
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  // If there's a user, it means a redirect is about to happen. Show a loader.
  // The initial global loading is now handled by AuthProvider.
  if (user) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <Skeleton className="h-96 w-full max-w-md" />
        </div>
    );
  }
  
  // If no user, show the login component.
  return (
    <main className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center min-h-screen">
      <Login />
    </main>
  );
}
