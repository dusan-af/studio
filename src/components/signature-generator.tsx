
"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Copy, Upload, X, User, Briefcase, Link as LinkIcon, AlertCircle, Code, Save, Trash2, LogOut, PlusCircle, Phone, Loader2, ImageIcon, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import GmailInstructions from "./gmail-instructions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { auth, db, storage } from "@/lib/firebase/firebase";
import { collection, doc, setDoc, getDocs, deleteDoc, addDoc, serverTimestamp, query, orderBy, where } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, listAll } from "firebase/storage";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getSanitizedHtml } from "@/app/actions";
import { deleteImageByUrl } from "@/lib/firebase/storage";
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';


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
  signatureName: z.string().min(1, "Signature name is required."),
  fullName: z.string().min(1, "Full name is required."),
  title: z.string().min(1, "Title is required."),
  phoneNumber: z.string().optional(),
  photoUrl: z.string().optional(),
  ...optionalLinksConfig.reduce((acc, link) => {
    acc[link.id] = z.boolean();
    if (link.isCustom) {
      acc[`${link.id}Url`] = z.string().url("Please enter a valid URL.").or(z.literal(""));
    }
    return acc;
  }, {} as Record<string, any>),
});

type SignatureFormData = z.infer<typeof schema>;

// Add id and timestamp to the type for local state management
type StoredSignatureData = SignatureFormData & { id: string; createdAt?: any; userId?: string; userDisplayName?: string };

const SignaturePreview = React.memo(({ data, photo }: { data: Partial<SignatureFormData>, photo: string | null }) => {
    const inlineLinksIds = ["demo", "booking", "support"];
    const singleLinks = optionalLinksConfig.filter(link => !inlineLinksIds.includes(link.id));
    const inlineLinks = optionalLinksConfig.filter(link => inlineLinksIds.includes(link.id));

    const activeInlineLinks = inlineLinks.filter(link => {
        if (!data[link.id as keyof SignatureFormData]) return false;
        const url = link.isCustom ? data[`${link.id}Url` as keyof SignatureFormData] : link.defaultUrl;
        return !!url;
    });

    return (
      <div className="bg-white p-4 rounded-lg shadow-inner text-sm" style={{ fontFamily: 'Arial, sans-serif', color: '#222222' }}>
        <table cellPadding="0" cellSpacing="0" style={{ borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              {photo && (
                <td style={{ paddingRight: '15px', verticalAlign: 'top' }}>
                  <Image src={photo} alt="Profile" width="100" height="100" style={{ borderRadius: '50%', width: '100px', height: '100px', objectFit: 'cover' }} />
                </td>
              )}
              <td style={{ verticalAlign: 'top' }}>
                <table cellPadding="0" cellSpacing="0" style={{ borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr><td style={{ fontSize: '17px', fontWeight: 'bold', color: '#222222' }}>{data.fullName || "Your Name"}</td></tr>
                    <tr><td style={{ fontSize: '13px', color: '#5F5F5F', fontWeight: 'normal', lineHeight: '1.6' }}>
                        {data.title || 'Your Title'}, <a href="https://agentfire.com" style={{ color: '#29ABE2', textDecoration: 'none !important' }}><span style={{color: '#29ABE2'}}>AgentFire.com</span></a>
                    </td></tr>
                    {data.phoneNumber && (
                       <tr><td style={{ fontSize: '13px', color: '#5F5F5F', lineHeight: '1.6' }}>{data.phoneNumber}</td></tr>
                    )}
                    <tr><td style={{ fontSize: '13px', color: '#5F5F5F', paddingTop: '10px', paddingBottom: '2px', fontWeight: 'bold', lineHeight: '1.6' }}>🏆 2025's Top Rated Real Estate Websites</td></tr>
                    <tr><td style={{ fontSize: '13px', color: '#5F5F5F', paddingBottom: '10px', lineHeight: '1.6' }}>
                      (#1 on ALL Major Platforms - <a href="https://www.facebook.com/pg/AgentFireSites/reviews/" style={{ color: '#29ABE2', textDecoration: 'none !important' }}><span style={{color: '#29ABE2'}}>Meta</span></a>, <a href="https://goo.gl/TetPGc" style={{ color: '#29ABE2', textDecoration: 'none !important' }}><span style={{color: '#29ABE2'}}>Google</span></a>, <a href="https://www.trustpilot.com/review/agentfire.com" style={{ color: '#29ABE2', textDecoration: 'none !important' }}><span style={{color: '#29ABE2'}}>Trustpilot</span></a>, <a href="https://www.g2.com/products/agentfire-2022-08-16/reviews" style={{ color: '#29ABE2', textDecoration: 'none !important' }}><span style={{color: '#29ABE2'}}>G2</span></a>)
                    </td></tr>
                    
                    {activeInlineLinks.length > 0 && (
                        <tr>
                            <td style={{ fontSize: '13px', color: '#5F5F5F', lineHeight: '1.6' }}>
                                {activeInlineLinks.map((link, index) => {
                                    const url = link.isCustom ? data[`${link.id}Url` as keyof SignatureFormData] : link.defaultUrl;
                                    const text = link.id === 'demo' ? link.text.replace(' (SDRs only)', '') : link.text;
                                    return (
                                        <React.Fragment key={link.id}>
                                            <span style={{ marginRight: '5px' }}>{link.emoji}</span>
                                            <a href={url as string} style={{ color: '#29ABE2', textDecoration: 'none !important', fontWeight: 'normal' }}>
                                                <span style={{ color: '#29ABE2', textDecoration: 'none !important' }}>{text}</span>
                                            </a>
                                            {index < activeInlineLinks.length - 1 && <span style={{ margin: '0 5px', color: '#CCCCCC' }}>|</span>}
                                        </React.Fragment>
                                    );
                                })}
                            </td>
                        </tr>
                    )}

                    {singleLinks.map(link => {
                      if (data[link.id as keyof SignatureFormData]) {
                        const url = link.isCustom ? data[`${link.id}Url` as keyof SignatureFormData] : link.defaultUrl;
                        if (!url) return null;
                        return (
                          <tr key={link.id}>
                            <td style={{ fontSize: '13px', color: '#5F5F5F', lineHeight: '1.6' }}>
                              <span style={{ marginRight: '5px' }}>{link.emoji}</span>
                              <a href={url as string} style={{ color: '#29ABE2', textDecoration: 'none !important', fontWeight: 'normal' }}>
                                <span style={{ color: '#29ABE2', textDecoration: 'none !important' }}>{link.text}</span>
                              </a>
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

const MemoizedSignaturePreview = React.memo(({ forwardedRef, ...props }: { forwardedRef: React.Ref<HTMLDivElement>, data: Partial<SignatureFormData>, photo: string | null }) => (
  <div ref={forwardedRef}>
      <SignaturePreview {...props} />
  </div>
));
MemoizedSignaturePreview.displayName = "MemoizedSignaturePreview";


export default function SignatureGenerator() {
  const { toast } = useToast();
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const signaturePreviewRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const [isFormLoading, setIsFormLoading] = useState(true);

  const [signatures, setSignatures] = useState<StoredSignatureData[]>([]);
  const [selectedSignatureId, setSelectedSignatureId] = useState<string | null>(null);

  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [isGalleryLoading, setIsGalleryLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("upload");

  const defaultFormValues: SignatureFormData = useMemo(() => ({
      signatureName: "My Signature",
      fullName: user?.displayName || "",
      title: "",
      phoneNumber: "",
      photoUrl: user?.photoURL || "",
      ...optionalLinksConfig.reduce((acc, link) => {
        acc[link.id] = false;
        if (link.isCustom) {
          acc[`${link.id}Url`] = "";
        }
        return acc;
      }, {} as Record<string, any>),
  }), [user]);

  const { register, control, watch, formState: { errors }, trigger, setValue, reset } = useForm<SignatureFormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultFormValues,
    mode: "onChange",
  });

  const formData = watch();
  const photoUrl = watch("photoUrl");

  const fetchSignatures = useCallback(async () => {
    if (!user) return;
    setIsFormLoading(true);
    try {
      const signaturesRef = collection(db, "signatures");
      const q = query(signaturesRef, where("userId", "==", user.uid), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetchedSignatures = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as StoredSignatureData));
      setSignatures(fetchedSignatures);

      if (fetchedSignatures.length > 0) {
        const currentSignature = fetchedSignatures[0];
        setSelectedSignatureId(currentSignature.id);
        reset(currentSignature);
        setProfilePhoto(currentSignature.photoUrl || null);
      } else {
        setSelectedSignatureId(null);
        reset(defaultFormValues);
        setProfilePhoto(defaultFormValues.photoUrl || null);
      }
    } catch (error) {
      console.error("Error fetching signatures:", error);
      toast({
        variant: "destructive",
        title: "Loading Failed",
        description: "Could not load your saved signatures.",
      });
    } finally {
      setIsFormLoading(false);
    }
  }, [user, reset, toast, defaultFormValues]);

  useEffect(() => {
    if (user && !authLoading) {
        fetchSignatures();
    } else if (!authLoading && !user) {
        setIsFormLoading(false);
    }
  }, [user, authLoading, fetchSignatures]);


  useEffect(() => {
    if (photoUrl) {
      setProfilePhoto(photoUrl);
    } else {
      setProfilePhoto(null);
    }
  }, [photoUrl]);

  const fetchGalleryImages = useCallback(async () => {
    if (!user) return;
    setIsGalleryLoading(true);
    try {
        const userPhotosRef = ref(storage, `profile-photos/${user.uid}`);
        const photoList = await listAll(userPhotosRef);
        const urls = await Promise.all(photoList.items.map(itemRef => getDownloadURL(itemRef)));
        setGalleryImages(urls);
    } catch (error) {
        console.error("Error fetching gallery images:", error);
        toast({
            variant: "destructive",
            title: "Could not load gallery",
            description: "There was a problem fetching your uploaded images."
        });
    } finally {
        setIsGalleryLoading(false);
    }
  }, [user, toast]);
  
  useEffect(() => {
    if (activeTab === 'gallery') {
        fetchGalleryImages();
    }
  }, [activeTab, fetchGalleryImages]);


  const handleSelectSignature = (id: string | null) => {
    setSelectedSignatureId(id);
    if (id) {
        const signature = signatures.find(s => s.id === id);
        if (signature) {
            reset(signature);
            setProfilePhoto(signature.photoUrl || null);
        }
    } else { // "Create New" selected
        reset(defaultFormValues);
        setProfilePhoto(defaultFormValues.photoUrl || null);
    }
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "image/jpeg" && file.type !== "image/png") {
        toast({
            variant: "destructive",
            title: "Invalid File Type",
            description: "Please upload a JPEG or PNG image.",
        });
        return;
    }

    setIsUploading(true);
    try {
        const storageRef = ref(storage, `profile-photos/${user.uid}/${file.name}`);
        const uploadResult = await uploadBytes(storageRef, file);
        const downloadUrl = await getDownloadURL(uploadResult.ref);
        
        setValue("photoUrl", downloadUrl, { shouldValidate: true });
        setProfilePhoto(downloadUrl);
        toast({
          title: "Photo Uploaded!",
          description: "Your new profile photo has been uploaded successfully.",
        });
        // Refresh gallery if user uploads
        if(activeTab === 'gallery') {
            fetchGalleryImages();
        }

    } catch (error) {
        console.error("Error uploading photo:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "Could not upload your photo. Please try again.",
        });
    } finally {
        setIsUploading(false);
    }
  };
  
  const handleRemovePhoto = () => {
    setValue("photoUrl", "");
  }

  const handleDeletePhoto = async (imageUrl: string) => {
    try {
        await deleteImageByUrl(imageUrl);
        setGalleryImages(prev => prev.filter(url => url !== imageUrl));
        if (photoUrl === imageUrl) {
            setValue("photoUrl", "");
        }
        toast({
            title: "Photo Deleted",
            description: "The image has been permanently removed.",
        });
    } catch (error) {
        console.error("Error deleting photo:", error);
        toast({
            variant: "destructive",
            title: "Delete Failed",
            description: "Could not delete the photo. It might have already been removed.",
        });
    }
  };

  const validateAndToast = async () => {
    const isValid = await trigger();
    if (!isValid) {
        toast({
            variant: "destructive",
            title: "Incomplete Form",
            description: "Please fill in all required fields and correct any errors.",
        });
    }
    return isValid;
  }
  
  const handleSaveSignature = async () => {
    if (!user || !(await validateAndToast())) return;

    setIsSaving(true);
    const signatureData = watch();
    
    try {
        let docIdToSelect = selectedSignatureId;
        const signaturesCollectionRef = collection(db, "signatures");

        if (selectedSignatureId) {
            const docRef = doc(signaturesCollectionRef, selectedSignatureId);
            await setDoc(docRef, signatureData, { merge: true });
            toast({
                title: "Signature Updated!",
                description: "Your signature has been successfully updated.",
            });
        } else {
            const dataToSave = {
                 ...signatureData,
                 userId: user.uid,
                 userDisplayName: user.displayName || 'N/A',
                 createdAt: serverTimestamp() 
            };
            const newDocRef = await addDoc(signaturesCollectionRef, dataToSave);
            docIdToSelect = newDocRef.id;
             toast({
                title: "Signature Saved!",
                description: "Your new signature has been saved.",
            });
        }
        await fetchSignatures();
        if (docIdToSelect) {
            setSelectedSignatureId(docIdToSelect);
        }
    } catch (error) {
        console.error("Save failed", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: "Could not save the signature. Please try again.",
        });
    } finally {
        setIsSaving(false);
    }
  };
  
  const handleDeleteSignature = async () => {
    if (!user || !selectedSignatureId) return;
    
    setIsDeleting(true);
    try {
        const docRef = doc(db, "signatures", selectedSignatureId);
        await deleteDoc(docRef);
        
        toast({
            title: "Signature Deleted",
            description: "Your signature has been removed.",
        });
        await fetchSignatures(); 
    } catch (error) {
         console.error("Delete failed", error);
        toast({
            variant: "destructive",
            title: "Delete Failed",
            description: "Could not delete the signature. Please try again.",
        });
    } finally {
        setIsDeleting(false);
    }
  };

 const handleCopySignature = async () => {
    if (!(await validateAndToast())) return;

    if (signaturePreviewRef.current) {
      const rawHtml = signaturePreviewRef.current.innerHTML;
      
      try {
        const sanitizedResult = await getSanitizedHtml(rawHtml);
        const blob = new Blob([sanitizedResult], { type: "text/html" });
        const clipboardItem = new ClipboardItem({ "text/html": blob });
        await navigator.clipboard.write([clipboardItem]);

        toast({
          title: "Signature Copied!",
          description: "Your new email signature is on your clipboard.",
        });
      } catch (err) {
        console.warn("Clipboard API failed, trying fallback:", err);
        const tempEl = document.createElement("div");
        tempEl.style.position = 'absolute';
        tempEl.style.left = '-9999px';
        tempEl.innerHTML = rawHtml;
        document.body.appendChild(tempEl);
        
        const range = document.createRange();
        range.selectNodeContents(tempEl);
        
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        
        try {
            const successful = document.execCommand("copy");
            if (!successful) {
                throw new Error("Fallback copy method failed.");
            }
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
        } finally {
            document.body.removeChild(tempEl);
        }
      }
    }
  };

  const handleCopySource = async () => {
    if (!await validateAndToast()) return;

    if (signaturePreviewRef.current) {
      const rawHtml = signaturePreviewRef.current.innerHTML;
      try {
        const sanitizedResult = await getSanitizedHtml(rawHtml);
        await navigator.clipboard.writeText(sanitizedResult);
        toast({
          title: "Source Code Copied!",
          description: "The signature's HTML source is on your clipboard.",
        });
      } catch (error) {
        console.error("Source copy failed", error);
        toast({
          variant: "destructive",
          title: "Copy Failed",
          description: "Could not copy the source code. Please try again.",
        });
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const formatPhoneNumber = (value: string) => {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };
  
  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedPhoneNumber = formatPhoneNumber(e.target.value);
    setValue("phoneNumber", formattedPhoneNumber, { shouldValidate: true });
  };
  

  if (authLoading || isFormLoading) {
      return (
           <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card><CardHeader><Skeleton className="h-8 w-48" /></CardHeader><CardContent><div className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /></div></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-8 w-48" /></CardHeader><CardContent><div className="space-y-4"><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-full" /></div></CardContent></Card>
                </div>
                 <div className="lg:col-span-3 space-y-6">
                    <Card><CardHeader><Skeleton className="h-8 w-48" /></CardHeader><CardContent><Skeleton className="h-48 w-full" /></CardContent></Card>
                </div>
            </div>
      )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-md transition-shadow hover:shadow-lg">
           <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Signature Editor</CardTitle>
              <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="mr-2 h-4 w-4" /> Logout</Button>
            </div>
            <CardDescription>Select a signature to edit, or create a new one.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="signature-select">Your Signatures</Label>
                <div className="flex gap-2">
                    <Select onValueChange={(value) => handleSelectSignature(value === 'new' ? null : value)} value={selectedSignatureId || 'new'}>
                        <SelectTrigger id="signature-select">
                            <SelectValue placeholder="Select a signature..." />
                        </SelectTrigger>
                        <SelectContent>
                            {signatures.map(s => (
                                <SelectItem key={s.id} value={s.id}>{s.signatureName}</SelectItem>
                            ))}
                            <SelectItem value="new">
                                <span className="flex items-center gap-2"><PlusCircle className="h-4 w-4" /> Create New Signature</span>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
             </div>
              <div className="space-y-2">
                <Label htmlFor="signatureName">Signature Name</Label>
                <Input id="signatureName" {...register("signatureName")} placeholder="e.g., 'Default' or 'Sales Team'" />
                {errors.signatureName && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" />{errors.signatureName.message}</p>}
              </div>
          </CardContent>
        </Card>


        <Card className="shadow-md transition-shadow hover:shadow-lg">
          <CardHeader>
            <CardTitle>Step 1: Your Details</CardTitle>
            <CardDescription>Enter your name, title, and add a photo.</CardDescription>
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
              <Label htmlFor="phoneNumber">Phone Number (Optional)</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Controller
                  control={control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <Input
                      {...field}
                      onChange={handlePhoneInputChange}
                      placeholder="(555) 123-4567"
                      className="pl-9"
                    />
                  )}
                />
              </div>
              {errors.phoneNumber && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" />{errors.phoneNumber.message}</p>}
            </div>
            <div className="space-y-2">
                <Label>Profile Photo</Label>
                 {profilePhoto && (
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Image src={profilePhoto} alt="Profile preview" className="h-16 w-16 rounded-full object-cover" width={64} height={64} />
                             <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full" onClick={handleRemovePhoto}><X className="h-4 w-4" /></Button>
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground">Using selected photo. <br/>Change it below.</p>
                    </div>
                )}
                  <Tabs defaultValue="upload" className="w-full" onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="upload">Upload</TabsTrigger>
                      <TabsTrigger value="gallery">Gallery</TabsTrigger>
                      <TabsTrigger value="link">From Link</TabsTrigger>
                    </TabsList>
                    <TabsContent value="upload" className="mt-4">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center border">
                          {profilePhoto ? <Image src={profilePhoto} alt="Current" width={64} height={64} className="rounded-full object-cover" /> : <User className="h-8 w-8 text-muted-foreground"/>}
                        </div>
                        <Button asChild variant="outline" disabled={isUploading}>
                            <label htmlFor="photo-upload" className="cursor-pointer">
                                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                                {isUploading ? 'Uploading...' : 'Upload Image'}
                                <input id="photo-upload" type="file" accept="image/png, image/jpeg" className="sr-only" onChange={handlePhotoUpload} disabled={isUploading} />
                            </label>
                        </Button>
                      </div>
                       <p className="text-xs text-muted-foreground mt-2">Recommended: Square image, PNG or JPG format.</p>
                    </TabsContent>
                    <TabsContent value="gallery" className="mt-4">
                      {isGalleryLoading ? (
                         <div className="grid grid-cols-3 gap-2">
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                         </div>
                      ) : galleryImages.length > 0 ? (
                        <PhotoProvider>
                            <div className="grid grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-2">
                                {galleryImages.map((url) => (
                                    <div key={url} className="relative group aspect-square">
                                        <Image
                                            src={url}
                                            alt="Gallery image"
                                            width={100}
                                            height={100}
                                            className={`w-full h-full object-cover rounded-md cursor-pointer border-2 ${photoUrl === url ? 'border-primary' : 'border-transparent'}`}
                                            onClick={() => setValue("photoUrl", url, { shouldValidate: true })}
                                        />
                                        <div className="absolute inset-0 bg-black/60 rounded-md flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <PhotoView src={url}>
                                                <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20"><Eye className="h-4 w-4"/></Button>
                                            </PhotoView>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                     <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-destructive"><Trash2 className="h-4 w-4"/></Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                    <AlertDialogTitle>Delete this photo?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This action cannot be undone. The photo will be permanently deleted from the server.
                                                    </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDeletePhoto(url)} variant="destructive">Delete</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </PhotoProvider>
                      ) : (
                        <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
                            <ImageIcon className="mx-auto h-12 w-12" />
                            <h3 className="mt-2 text-sm font-medium">No images yet</h3>
                            <p className="mt-1 text-sm">Upload an image in the "Upload" tab to see it here.</p>
                        </div>
                      )}
                    </TabsContent>
                    <TabsContent value="link" className="mt-4 space-y-2">
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          {...register("photoUrl")} 
                          placeholder="https://example.com/photo.png" 
                          className="pl-9"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                 {errors.photoUrl && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" />{errors.photoUrl.message}</p>}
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <CardTitle>Live Preview</CardTitle>
                        <CardDescription>Your signature as it will appear in Gmail.</CardDescription>
                    </div>
                     <div className="flex flex-wrap gap-2">
                        <Button onClick={handleSaveSignature} variant="outline" disabled={isSaving}>
                            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            {isSaving ? 'Saving...' : (selectedSignatureId ? 'Update Signature' : 'Save Signature')}
                        </Button>
                         {selectedSignatureId && (
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" disabled={isDeleting}>
                                        {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                                        {isDeleting ? 'Deleting...' : 'Delete'}
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete your
                                        <span className="font-semibold"> "{watch('signatureName')}"</span> signature.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteSignature}>Delete</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-md border bg-muted mb-4">
                <MemoizedSignaturePreview forwardedRef={signaturePreviewRef} data={formData} photo={profilePhoto} />
              </div>
               <div className="flex flex-col sm:flex-row gap-2 w-full">
                  <Button onClick={handleCopySignature} className="flex-1">
                      <Copy className="mr-2 h-4 w-4" />
                      Copy signature
                  </Button>
                  <Button onClick={handleCopySource} variant="secondary" className="flex-1">
                      <Code className="mr-2 h-4 w-4" />
                      Copy source code
                  </Button>
                </div>
            </CardContent>
        </Card>
        
        <GmailInstructions />
      </div>
    </div>
  );
}
