
"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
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
      
      // Centralized redirect logic
      if (currentUser) {
        // If user is logged in and on the homepage, redirect to dashboard.
        if (pathname === '/') {
          router.push('/dashboard');
        }
      } else {
        // If user is not logged in and not on the homepage, redirect to homepage.
        if (pathname !== '/') {
          router.push('/');
        }
      }
    });

    return () => unsubscribe();
  }, [router, pathname]); // Add router and pathname to dependencies
  
  // This is the global loading state. It will show a skeleton loader until
  // Firebase has determined the initial auth state. This also covers the brief
  // moment of redirection.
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

// This is a client-side hook to protect routes
// The primary redirect logic is now in AuthProvider, but this is still a good
// safeguard for components that absolutely require a user.
export const useRequireAuth = () => {
  const { user, loading } = useAuth();
  
  // This hook no longer needs to perform redirection. It just provides the auth state.
  // The AuthProvider handles the redirect centrally.

  return { user, loading };
};
