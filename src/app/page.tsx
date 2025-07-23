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
    // Prevent navigation until loading is complete
    if (loading) {
      return;
    }

    // If there is a user, redirect to the dashboard
    if (user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  // While loading, or if the user is logged in and we are about to redirect, show a skeleton loader.
  if (loading || user) {
    return <div className="flex h-screen w-full items-center justify-center"><Skeleton className="h-96 w-full max-w-md" /></div>;
  }
  
  // If not loading and no user, show the login component.
  return (
    <main className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center min-h-screen">
      <Login />
    </main>
  );
}
