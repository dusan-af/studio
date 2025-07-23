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
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user.email?.endsWith('@agentfire.com')) {
        toast({
          title: "Login Successful",
          description: `Welcome, ${user.displayName}!`,
        });
        router.push('/dashboard');
      } else {
        await auth.signOut();
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: "Only @agentfire.com emails are allowed.",
        });
      }
    } catch (error: any) {
        if (error.code === 'auth/cancelled-popup-request') {
             toast({
                variant: "destructive",
                title: "Login Canceled",
                description: "You closed the login window before completing authentication.",
            });
        } else if (error.code === 'auth/popup-closed-by-user') {
            // This is another common error code when the popup is closed.
            toast({
                variant: "destructive",
                title: "Login Canceled",
                description: "The login process was canceled.",
            });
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
