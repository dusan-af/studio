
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
      
      if (currentUser) {
        if (pathname === '/') {
          router.push('/dashboard');
        }
      } else {
        if (pathname !== '/') {
          router.push('/');
        }
      }
    });

    // Handle the redirect result from Google Sign-In
    getRedirectResult(auth).catch((error) => {
      // Handle errors from the redirect.
      // This is a good place to catch errors like "account-exists-with-different-credential".
      console.error("Error from redirect result:", error);
    });

    return () => unsubscribe();
  }, [router, pathname]);
  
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
