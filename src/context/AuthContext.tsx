
"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';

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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setLoading(false);
      
      const sessionToken = user ? await user.getIdToken() : null;
      
      if (sessionToken) {
        Cookies.set('sessionToken', sessionToken, { expires: 1 });
      } else {
        Cookies.remove('sessionToken');
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!user && pathname.startsWith('/dashboard')) {
        router.push('/');
      } else if (user && pathname === '/') {
        router.push('/dashboard');
      }
    }
  }, [user, loading, router, pathname]);

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }
  
  if (!user && pathname.startsWith('/dashboard')) {
      return <div className="flex h-screen items-center justify-center">Redirecting to login...</div>;
  }

  if (user && pathname === '/') {
      return <div className="flex h-screen items-center justify-center">Redirecting to dashboard...</div>;
  }

  return <>{children}</>;
};

export const useAuth = () => useContext(AuthContext);
