
"use client";

import { useState, useEffect } from "react";
import Image from 'next/image';
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult, setPersistence, browserSessionPersistence, onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Login() {
  const { toast } = useToast();
  // Start in a 'signing in' state to handle the redirect flow correctly.
  // This prevents the user from trying to click the login button while auth state is being resolved.
  const [isSigningIn, setIsSigningIn] = useState(true); 
  const router = useRouter();

  useEffect(() => {
    // This effect runs on page load and handles the result of a redirect.
    const processRedirectResult = async () => {
      try {
        await setPersistence(auth, browserSessionPersistence);
        const result = await getRedirectResult(auth);
        
        // If `result` is not null, it means the user has just been redirected
        // back from the Google sign-in page. The onAuthStateChanged listener
        // in AuthContext will handle the user state update and the page redirect.
        if (result) {
           // User is signed in. The parent component (page.tsx) will handle the redirect to dashboard.
           // We keep isSigningIn true to show the loading state.
        } else {
            // No redirect result, check current auth state
            const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
                if (user) {
                    // User is already signed in, let parent component redirect.
                    // Keep isSigningIn true to show loading state.
                } else {
                    // If no user, we are ready for a new login attempt.
                    setIsSigningIn(false);
                }
                unsubscribe(); // We only need to check this once on initial load
            });
        }
      } catch (error: any) {
        console.error("Redirect Sign-In Error", error);
        
        let title = "Login Failed";
        let description = "An unexpected error occurred during sign-in. Please try again.";

        if (error.code === 'auth/account-exists-with-different-credential') {
            description = "An account already exists with the same email address but different sign-in credentials. Please sign in using the original method.";
        }

        toast({
            variant: "destructive",
            title: title,
            description: description,
        });
        setIsSigningIn(false);
      }
    };

    processRedirectResult();
  }, [toast]);

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      'hd': 'agentfire.com'
    });
    
    // We will now ONLY use signInWithRedirect
    try {
      await signInWithRedirect(auth, provider);
      // The user will be redirected to Google. After they sign in, they will be
      // redirected back to this page, and the useEffect hook will handle the result.
    } catch (error) {
      console.error("Google Sign-In Redirect Error", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Could not initiate sign-in. Please check your connection and try again.",
      });
      setIsSigningIn(false);
    }
  };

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
              disabled={isSigningIn}
            >
              {isSigningIn ? 'Loading...' : 'Sign in with Google'}
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <AlertCircle className="h-3 w-3" /> Only @agentfire.com accounts are permitted.
            </p>
        </CardContent>
    </Card>
  );
}
