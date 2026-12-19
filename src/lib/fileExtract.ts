// Resume / JD text extraction from PDF and DOCX in the browser.

// PDF.js worker setup — use the version-matched worker bundled by pdfjs-dist.
import * as pdfjsLib from 'pdfjs-dist';
// Vite-friendly worker import. The `?url` suffix returns the asset URL string.
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

import mammoth from 'mammoth';

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    return extractTextFromPdf(file);
  }
  if (name.endsWith('.docx')) {
    return extractTextFromDocx(file);
  }
  if (name.endsWith('.txt') || file.type.startsWith('text/')) {
    return file.text();
  }
  // Fallback: try to read as text.
  try {
    return await file.text();
  } catch {
    throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
  }
}

async function extractTextFromPdf(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((it) => ('str' in it ? (it as { str: string }).str : '')).join(' ');
    text += pageText + '\n';
  }
  return text.trim();
}

async function extractTextFromDocx(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buf });
  return result.value.trim();
}
