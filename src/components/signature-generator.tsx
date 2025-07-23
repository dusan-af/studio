"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Copy, Upload, X, User, Briefcase, Link as LinkIcon, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getSanitizedHtml } from "@/app/actions";
import GmailInstructions from "./gmail-instructions";

const optionalLinksConfig = [
  { id: "referral", emoji: "👉", text: "Refer a Friend, Get a Free Month!", defaultUrl: "https://agentfire.com/referral-program/", isCustom: false },
  { id: "blueprint", emoji: "🔥", text: "The Ultimate 21-Point Website Blueprint", defaultUrl: "https://agentfire.com/blueprint/", isCustom: false },
  { id: "demo", emoji: "📆", text: "Book a Demo (SDRs only)", isCustom: true, placeholder: "Your Calendly URL" },
  { id: "booking", emoji: "📆", text: "Book Time With Me", isCustom: true, placeholder: "Your Calendly URL" },
  { id: "support", emoji: "🛟", text: "Get Support", defaultUrl: "mailto:support@agentfire.com", isCustom: false },
  { id: "officeHours", emoji: "🏫", text: "Attend Our Weekly Office Hours", defaultUrl: "https://agentfire.com/office-hours/", isCustom: false },
  { id: "tribe", emoji: "🌟", text: "Tribe: Killer Real Estate Strategies", defaultUrl: "https://tribe.realestate", isCustom: false },
];

const schema = z.object({
  fullName: z.string().min(1, "Full name is required."),
  title: z.string().min(1, "Title is required."),
  ...optionalLinksConfig.reduce((acc, link) => {
    acc[link.id] = z.boolean();
    if (link.isCustom) {
      acc[`${link.id}Url`] = z.string().url("Please enter a valid URL.").or(z.literal(""));
    }
    return acc;
  }, {} as Record<string, any>),
});

type SignatureFormData = z.infer<typeof schema>;

const SignaturePreview = React.memo(({ data, photo }: { data: SignatureFormData, photo: string | null }) => {
    const signatureRef = useRef<HTMLDivElement>(null);
  
    return (
      <div ref={signatureRef} className="bg-white p-4 rounded-lg shadow-inner text-sm" style={{ fontFamily: 'Arial, sans-serif', color: '#222222' }}>
        <table cellPadding="0" cellSpacing="0" style={{ borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              {photo && (
                <td style={{ paddingRight: '15px', verticalAlign: 'top' }}>
                  <img src={photo} alt="Profile" width="100" height="100" style={{ borderRadius: '50%', width: '100px', height: '100px', objectFit: 'cover' }} />
                </td>
              )}
              <td style={{ verticalAlign: 'top' }}>
                <table cellPadding="0" cellSpacing="0" style={{ borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr><td style={{ fontSize: '15px', fontWeight: 'bold', color: '#222222' }}>{data.fullName || "Your Name"}</td></tr>
                    <tr><td style={{ fontSize: '13px', color: '#5F5F5F', paddingBottom: '10px' }}>{data.title ? `${data.title} // AgentFire.com` : 'Your Title // AgentFire.com'}</td></tr>
                    <tr><td style={{ fontSize: '13px', color: '#5F5F5F', paddingBottom: '10px' }}>🏆 2025's #1 Rated Real Estate Websites (Meta, Google, Trustpilot, G2)</td></tr>
                    {optionalLinksConfig.map(link => {
                      if (data[link.id as keyof SignatureFormData]) {
                        const url = link.isCustom ? data[`${link.id}Url` as keyof SignatureFormData] : link.defaultUrl;
                        if (!url) return null;
                        return (
                          <tr key={link.id}>
                            <td style={{ paddingBottom: '5px' }}>
                              <span style={{ fontSize: '13px', color: '#5F5F5F' }}>
                                <a href={url} style={{ color: '#29ABE2', textDecoration: 'none' }}>
                                  <strong style={{ fontWeight: 'normal' }}>{link.emoji} {link.text}</strong>
                                </a>
                              </span>
                            </td>
                          </tr>
                        );
                      }
                      return null;
                    })}
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
});
SignaturePreview.displayName = 'SignaturePreview';


export default function SignatureGenerator() {
  const { toast } = useToast();
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const signaturePreviewRef = useRef<HTMLDivElement>(null);

  const { register, control, watch, formState: { errors }, trigger } = useForm<SignatureFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      title: "",
      ...optionalLinksConfig.reduce((acc, link) => {
        acc[link.id] = false;
        if (link.isCustom) {
          acc[`${link.id}Url`] = "";
        }
        return acc;
      }, {} as Record<string, any>),
    },
    mode: "onChange",
  });

  const formData = watch();

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else if (file) {
      toast({
        variant: "destructive",
        title: "Invalid File Type",
        description: "Please upload a JPEG or PNG image.",
      });
    }
  };

  const handleCopy = async () => {
    const isValid = await trigger();
    if (!isValid) {
        toast({
            variant: "destructive",
            title: "Incomplete Form",
            description: "Please fill in all required fields and correct any errors.",
        });
        return;
    }
    if (signaturePreviewRef.current) {
        const rawHtml = signaturePreviewRef.current.innerHTML;
        try {
            const sanitizedHtml = await getSanitizedHtml(rawHtml);
            
            const blob = new Blob([sanitizedHtml], { type: 'text/html' });
            const clipboardItem = new ClipboardItem({ 'text/html': blob });
            
            await navigator.clipboard.write([clipboardItem]);
            
            toast({
                title: "Signature Copied!",
                description: "Your new email signature is on your clipboard.",
            });
        } catch (error) {
            console.error("Copy failed", error);
            toast({
                variant: "destructive",
                title: "Copy Failed",
                description: "Could not copy the signature. Please try again.",
            });
        }
    }
  };

  const MemoizedSignaturePreview = useCallback(() => (
    <div ref={signaturePreviewRef}>
        <SignaturePreview data={formData} photo={profilePhoto} />
    </div>
  ), [formData, profilePhoto]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-md transition-shadow hover:shadow-lg">
          <CardHeader>
            <CardTitle>Step 1: Your Details</CardTitle>
            <CardDescription>Enter your name, title, and upload a photo.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="fullName" {...register("fullName")} placeholder="John Doe" className="pl-9" />
              </div>
              {errors.fullName && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" />{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="title" {...register("title")} placeholder="Chief Fire Starter" className="pl-9" />
              </div>
              {errors.title && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" />{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Profile Photo (Optional)</Label>
                <div className="flex items-center gap-4">
                    {profilePhoto ? (
                        <div className="relative">
                            <img src={profilePhoto} alt="Profile preview" className="h-16 w-16 rounded-full object-cover" />
                            <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={() => setProfilePhoto(null)}><X className="h-4 w-4" /></Button>
                        </div>
                    ) : (
                         <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center"><User className="h-8 w-8 text-muted-foreground"/></div>
                    )}
                    <Button asChild variant="outline">
                        <label htmlFor="photo-upload" className="cursor-pointer">
                            <Upload className="mr-2 h-4 w-4" /> Upload
                            <input id="photo-upload" type="file" accept="image/png, image/jpeg" className="sr-only" onChange={handlePhotoUpload}/>
                        </label>
                    </Button>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md transition-shadow hover:shadow-lg">
            <CardHeader>
                <CardTitle>Step 2: Optional Links</CardTitle>
                <CardDescription>Select any additional links to include.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {optionalLinksConfig.map(link => (
                    <div key={link.id} className="space-y-2">
                         <div className="flex items-center space-x-2">
                            <Controller
                                name={link.id as keyof SignatureFormData}
                                control={control}
                                render={({ field }) => (
                                    <Checkbox
                                        id={link.id}
                                        checked={field.value as boolean}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <label htmlFor={link.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                {link.emoji} {link.text}
                            </label>
                        </div>
                        {formData[link.id as keyof SignatureFormData] && link.isCustom && (
                             <div className="pl-6">
                                <div className="relative">
                                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input {...register(`${link.id}Url` as keyof SignatureFormData)} placeholder={link.placeholder} className="pl-9" />
                                </div>
                                {errors[`${link.id}Url` as keyof typeof errors] && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" />{errors[`${link.id}Url` as keyof typeof errors]?.message}</p>}
                            </div>
                        )}
                    </div>
                ))}
            </CardContent>
        </Card>

      </div>

      <div className="lg:col-span-3 space-y-6">
         <Card className="shadow-md transition-shadow hover:shadow-lg sticky top-6">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Live Preview</CardTitle>
                        <CardDescription>Your signature as it will appear in Gmail.</CardDescription>
                    </div>
                    <Button onClick={handleCopy} variant="default" className="bg-accent hover:bg-accent/90">
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Signature
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <MemoizedSignaturePreview />
            </CardContent>
        </Card>
        
        <GmailInstructions />
      </div>
    </div>
  );
}
