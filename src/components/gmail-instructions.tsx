import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Settings, PenSquare, Save, Copy, MousePointerClick } from "lucide-react";

export default function GmailInstructions() {
  return (
    <Card className="shadow-md transition-shadow hover:shadow-lg">
      <CardHeader>
        <CardTitle>How to Add to Gmail</CardTitle>
        <CardDescription>Follow these simple steps to update your Gmail signature.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
          <AccordionItem value="item-1">
            <AccordionTrigger>
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary p-2 rounded-md"><Settings className="h-5 w-5" /></div>
                <span>Step 1: Open Gmail Settings</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pl-12 text-muted-foreground">
              In Gmail, click the <span className="font-semibold text-foreground">Gear icon</span> in the top right, then click <span className="font-semibold text-foreground">"See all settings"</span>.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary p-2 rounded-md"><PenSquare className="h-5 w-5" /></div>
                <span>Step 2: Find the Signature Section</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pl-12 text-muted-foreground">
              In the "General" tab, scroll down until you see the <span className="font-semibold text-foreground">"Signature"</span> section. Click <span className="font-semibold text-foreground">"+ Create new"</span> or select an existing signature to edit.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger>
              <div className="flex items-center gap-3">
                 <div className="bg-primary/10 text-primary p-2 rounded-md"><Copy className="h-5 w-5" /></div>
                <span>Step 3: Paste Your Signature</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pl-12 text-muted-foreground">
              After clicking the <span className="font-semibold text-foreground">"Copy Signature"</span> button on this page, simply paste (Ctrl+V or Cmd+V) into the signature box in Gmail. It will appear with all formatting intact.
            </AccordionContent>
          </AccordionItem>
           <AccordionItem value="item-4">
            <AccordionTrigger>
              <div className="flex items-center gap-3">
                 <div className="bg-primary/10 text-primary p-2 rounded-md"><MousePointerClick className="h-5 w-5" /></div>
                <span>Step 4: Set Signature Defaults</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pl-12 text-muted-foreground">
              Below the signature editor, use the dropdown menus for <span className="font-semibold text-foreground">"FOR NEW EMAILS USE"</span> and <span className="font-semibold text-foreground">"ON REPLY/FORWARD USE"</span> to select your newly created signature.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-5">
            <AccordionTrigger>
              <div className="flex items-center gap-3">
                 <div className="bg-primary/10 text-primary p-2 rounded-md"><Save className="h-5 w-5" /></div>
                <span>Step 5: Save Changes</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pl-12 text-muted-foreground">
              Scroll to the bottom of the settings page and click <span className="font-semibold text-foreground">"Save Changes"</span>. You're all set!
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
