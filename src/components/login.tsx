
"use client";

import { useState, useEffect } from "react";
import Image from 'next/image';
import { GoogleAuthProvider, signInWithPopup, setPersistence, browserSessionPersistence, User } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      'hd': 'agentfire.com'
    });

    try {
      await setPersistence(auth, browserSessionPersistence);
      await signInWithPopup(auth, provider);
      // On successful sign-in, the onAuthStateChanged listener in AuthContext
      // will update the user state, and the logic in page.tsx will
      // handle the redirect to the dashboard.
    } catch (error: any) {
        console.error("Popup Sign-In Error", error);
        
        let title = "Login Failed";
        let description = "An unexpected error occurred during sign-in. Please try again.";

        if (error.code === 'auth/popup-closed-by-user') {
            title = "Login Cancelled";
            description = "You closed the sign-in window before completing the process.";
        } else if (error.code === 'auth/account-exists-with-different-credential') {
            description = "An account already exists with the same email address but different sign-in credentials. Please sign in using the original method.";
        }
        
        toast({
            variant: "destructive",
            title: title,
            description: description,
        });
    } finally {
        setIsSigningIn(false);
    }
  };

  // The parent page.tsx will handle showing a skeleton while loading,
  // so we don't need a complex loading state here anymore.
  return (
    <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                 <Image 
                    src="https://agentfire.com/wp-content/uploads/2024/05/AgentFire-Logo-Horizontal-Color-205x50-1.png" 
                    alt="AgentFire Logo" 
                    width={184} 
                    height={45}
                    priority
                />
            </div>
            <CardTitle className="text-2xl">Welcome</CardTitle>
            <CardDescription>Sign in to generate your email signature.</CardDescription>
        </CardHeader>
        <CardContent>
            <Button 
              onClick={handleGoogleSignIn} 
              className="w-full"
              disabled={isSigningIn || loading} // Disable button while auth state is loading or signing in
            >
              {isSigningIn || loading ? 'Loading...' : 'Sign in with Google'}
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <AlertCircle className="h-3 w-3" /> Only @agentfire.com accounts are permitted.
            </p>
        </CardContent>
    </Card>
  );
}
