
"use client";

import { useState } from "react";
import Image from 'next/image';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      'hd': 'agentfire.com'
    });
    
    try {
      await signInWithPopup(auth, provider);
      // onAuthStateChanged in AuthContext will handle the redirect.
      // This avoids race conditions and is more reliable.
    } catch (error: any) {
        if (error.code === 'auth/popup-blocked') {
             toast({
                variant: "destructive",
                title: "Pop-up Blocked",
                description: "Your browser blocked the sign-in pop-up. Please enable pop-ups for this site and try again.",
            });
        } else if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
             // This can sometimes happen even if the user didn't cancel, especially in Firefox.
             // The onAuthStateChanged listener is the source of truth, so we don't always need to show an error here.
             // We'll only show a toast if the process truly seems to have been user-canceled.
             console.warn("Sign-in popup closed. Waiting for auth state change.");
        }
        else {
            console.error("Google Sign-In Error", error);
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: "An unexpected error occurred. Please try again.",
            });
        }
    } finally {
        // We leave isSigningIn as true, because the onAuthStateChanged
        // listener will trigger a redirect, and we don't want the user
        // to be able to click the button again in the meantime.
        // If an error occurs that doesn't result in a redirect, 
        // the user can refresh, but this state prevents double-clicks.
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
              {isSigningIn ? 'Signing In...' : 'Sign in with Google'}
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <AlertCircle className="h-3 w-3" /> Only @agentfire.com accounts are permitted.
            </p>
        </CardContent>
    </Card>
  );
}
