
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
    const handleAuth = async () => {
      // First, handle the redirect result. This is crucial for the redirect flow.
      try {
        await getRedirectResult(auth);
      } catch (error) {
        console.error("Error getting redirect result:", error);
      }

      // Then, set up the onAuthStateChanged listener.
      // This will run after getRedirectResult and will also handle direct visits.
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setLoading(false); // Only set loading to false after we have a definitive user state
      });

      return () => unsubscribe();
    };

    handleAuth();
  }, []);

  useEffect(() => {
    // This effect now solely handles redirection based on the stable auth state.
    if (loading) {
      return; // Do not redirect while authentication is in progress.
    }

    const isAuthPage = pathname === '/';

    if (user && isAuthPage) {
      router.push('/dashboard');
    } else if (!user && !isAuthPage) {
      router.push('/');
    }
  }, [user, loading, pathname, router]);

  // Show a full-screen loader while the initial auth check or redirect is being processed.
  // This prevents flashing the wrong page.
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
