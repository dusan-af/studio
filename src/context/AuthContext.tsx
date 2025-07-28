
"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User, getRedirectResult } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Handle the redirect result from Google Sign-In
    getRedirectResult(auth).catch((error) => {
      // Handle errors from the redirect.
      console.error("Error from redirect result:", error);
    });

    return () => unsubscribe();
  }, []);

  // This effect handles the redirection logic based on auth state.
  useEffect(() => {
    // We don't want to redirect while the initial user check is happening.
    if (loading) {
      return;
    }

    if (user) {
      // If the user is logged in and on the login page, redirect to dashboard.
      if (pathname === '/') {
        router.push('/dashboard');
      }
    } else {
      // If the user is not logged in and not on the login page, redirect there.
      if (pathname !== '/') {
        router.push('/');
      }
    }
  }, [user, loading, pathname, router]);
  
  // This is the crucial part. We show a full-page loader if:
  // 1. We are still performing the initial auth check.
  // 2. A redirect is pending (e.g., a logged-in user is on '/' or a logged-out user is not on '/').
  // This prevents rendering the wrong page and getting "stuck".
  if (loading || (user && pathname === '/') || (!user && pathname !== '/')) {
     return (
        <div className="flex h-screen w-full items-center justify-center">
            <div className="w-full max-w-4xl p-4">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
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
        </div>
    );
  }

  // Only once we're sure the user is on the correct page for their auth state, we render the app.
  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export const useRequireAuth = () => {
  const { user, loading } = useAuth();
  return { user, loading };
};
