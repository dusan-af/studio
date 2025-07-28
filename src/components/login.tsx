
"use client";

import { useState, useEffect } from "react";
import Image from 'next/image';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Login() {
  const { toast } = useToast();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      if (user) {
        setIsSigningIn(false);
      }
    });

    // Handle redirect result
    getRedirectResult(auth).catch((error) => {
        console.error("Redirect Sign-In Error", error);
        
        let title = "Login Failed";
        let description = "An unexpected error occurred during redirect sign-in. Please try again.";

        toast({
            variant: "destructive",
            title: title,
            description: description,
        });
        setIsSigningIn(false);
    });


    return () => unsubscribe();
  }, [toast]);

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      'hd': 'agentfire.com'
    });
    
    try {
      await signInWithPopup(auth, provider);
      // On successful sign-in, the onAuthStateChanged listener in the main page 
      // component will handle the redirect.
    } catch (error: any) {
        console.error("Google Sign-In Error", error);
        
        let title = "Login Failed";
        let description = "An unexpected error occurred. Please try again.";

        if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
            title = "Sign-in Canceled";
            description = "You canceled the Google Sign-In process. Retrying with redirect...";
            // Fallback to redirect method
            signInWithRedirect(auth, provider);
            return; // Return here because signInWithRedirect will navigate away
        } else if (error.code === 'auth/popup-blocked') {
            title = "Pop-up Blocked";
            description = "Pop-up blocked. Please allow pop-ups or try again. Retrying with redirect...";
             // Fallback to redirect method
            signInWithRedirect(auth, provider);
            return; // Return here because signInWithRedirect will navigate away
        }

        toast({
            variant: "destructive",
            title: title,
            description: description,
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
              {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <AlertCircle className="h-3 w-3" /> Only @agentfire.com accounts are permitted.
            </p>
        </CardContent>
    </Card>
  );
}
