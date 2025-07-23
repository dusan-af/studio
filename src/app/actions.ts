'use server';

import { sanitizeHtml } from '@/ai/flows/sanitize-html';

export async function getSanitizedHtml(html: string): Promise<string> {
  if (!html) {
    return "";
  }
  
  try {
    const result = await sanitizeHtml({ html });
    return result.sanitizedHtml;
  } catch (error) {
    console.error("Error sanitizing HTML:", error);
    // Fallback to the original HTML if sanitization fails as a safety measure
    return html;
  }
}
