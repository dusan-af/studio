// src/ai/flows/sanitize-html.ts
'use server';

/**
 * @fileOverview A flow for sanitizing HTML input using GenAI to prevent malformed HTML.
 *
 * - sanitizeHtml - A function that sanitizes HTML input.
 * - SanitizeHtmlInput - The input type for the sanitizeHtml function.
 * - SanitizeHtmlOutput - The return type for the sanitizeHtml function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SanitizeHtmlInputSchema = z.object({
  html: z
    .string()
    .describe('The HTML string to sanitize.'),
});
export type SanitizeHtmlInput = z.infer<typeof SanitizeHtmlInputSchema>;

const SanitizeHtmlOutputSchema = z.object({
  sanitizedHtml: z
    .string()
    .describe('The sanitized HTML output.'),
});
export type SanitizeHtmlOutput = z.infer<typeof SanitizeHtmlOutputSchema>;

export async function sanitizeHtml(input: SanitizeHtmlInput): Promise<SanitizeHtmlOutput> {
  return sanitizeHtmlFlow(input);
}

const sanitizeHtmlPrompt = ai.definePrompt({
  name: 'sanitizeHtmlPrompt',
  input: {schema: SanitizeHtmlInputSchema},
  output: {schema: SanitizeHtmlOutputSchema},
  prompt: `You are an expert at sanitizing HTML to prevent malformed code and ensure it renders correctly in Gmail.

  Please sanitize the following HTML, removing any potentially harmful or malformed elements or attributes:
  
  HTML to sanitize:
  {{html}}
  
  Ensure the output is valid HTML that will render correctly in Gmail.
  Do not remove standard HTML tags such as b, i, a, br, span, div, table, tbody, tr, td, etc.
  Preserve basic formatting and links.
  Remove any Javascript or CSS code.`, 
});

const sanitizeHtmlFlow = ai.defineFlow(
  {
    name: 'sanitizeHtmlFlow',
    inputSchema: SanitizeHtmlInputSchema,
    outputSchema: SanitizeHtmlOutputSchema,
  },
  async input => {
    const {output} = await sanitizeHtmlPrompt(input);
    return output!;
  }
);
