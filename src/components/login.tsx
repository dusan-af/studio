
"use client";

import { useState, useEffect } from "react";
import Image from 'next/image';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User, signInWithRedirect, getRedirectResult, setPersistence, browserSessionPersistence } from 'firebase/auth';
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
    // Set persistence on component mount
    setPersistence(auth, browserSessionPersistence);
    
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      if (user) {
        setIsSigningIn(false);
        // The redirect to /dashboard is handled by the Home page (page.tsx)
      }
    });

    // Handle redirect result on initial load
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          // This is a redirect result. The onAuthStateChanged listener will handle the user state.
        }
      })
      .catch((error) => {
        console.error("Redirect Sign-In Error", error);
        
        let title = "Login Failed";
        let description = "An unexpected error occurred during sign-in. Please try again.";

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
      // First, try signing in with a popup
      await signInWithPopup(auth, provider);
      // On successful sign-in, the onAuthStateChanged listener will trigger the redirect
      // in the Home page component.
    } catch (error: any) {
        console.error("Google Sign-In Popup Error", error);
        
        // If popup fails (e.g., blocked by browser or closed), fall back to redirect
        if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
            try {
                await signInWithRedirect(auth, provider);
                // After this, the page will redirect to Google and then back to your app.
                // The getRedirectResult useEffect will handle the result.
            } catch (redirectError) {
                console.error("Google Sign-In Redirect Error", redirectError);
                toast({
                    variant: "destructive",
                    title: "Login Failed",
                    description: "Could not initiate sign-in. Please check your connection and try again.",
                });
                setIsSigningIn(false);
            }
        } else {
             toast({
                variant: "destructive",
                title: "Login Failed",
                description: "An unexpected error occurred. Please try again.",
            });
            setIsSigningIn(false);
        }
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
