
"use client";

import { useState } from "react";
import Image from 'next/image';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";
import { useRouter } from 'next/navigation';

export default function Login() {
  const { toast } = useToast();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      'hd': 'agentfire.com'
    });
    
    try {
      await signInWithPopup(auth, provider);
      // On successful sign-in, the AuthProvider's onAuthStateChanged listener
      // will handle the redirection to the dashboard.
      // We no longer need to push the route here, as it was causing race conditions.
    } catch (error: any) {
        console.error("Google Sign-In Error", error);
        
        if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
            toast({
                variant: "destructive",
                title: "Sign-in Canceled",
                description: "You canceled the Google Sign-In process.",
            });
        } else if (error.code === 'auth/popup-blocked') {
             toast({
                variant: "destructive",
                title: "Pop-up Blocked",
                description: "Please allow pop-ups for this site to sign in with Google.",
            });
        } else {
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: "An unexpected error occurred during sign-in. Please try again.",
            });
        }
    } finally {
      // This is crucial: only reset the signing-in state if there was an error.
      // On success, the component will unmount or be replaced by the redirect,
      // so we don't want the button to flash back to its active state.
      // The check here is simplified to just resetting it in all cases for now
      // to ensure the user can always try again if something unexpected happens.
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
              {isSigningIn ? 'Signing In...' : 'Sign in with Google'}
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <AlertCircle className="h-3 w-3" /> Only @agentfire.com accounts are permitted.
            </p>
        </CardContent>
    </Card>
  );
}
