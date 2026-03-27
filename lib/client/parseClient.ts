/**
 * Client-side file parsing utilities
 * These functions replace the API routes for static hosting compatibility
 */

import { parseCsv } from '@/lib/parseCsv';
import { parseXlsx, getXlsxSheets } from '@/lib/parseXlsx';
import { importFromUrl } from '@/lib/importFromUrl';

// Security constants (same as API)
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_FILE_TYPES = ['csv', 'xlsx'];

export interface ParseResult {
  headers: string[];
  rows: Array<Record<string, string>>;
  errors: string[];
  sheets?: any[];
  fileType?: string;
  requiresAdvancedMapping?: boolean;
}

/**
 * Parse a file client-side (replaces /api/parse for file uploads)
 */
export async function parseFileClient(file: File): Promise<ParseResult> {
  // Security: Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      headers: [],
      rows: [],
      errors: [`File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`]
    };
  }

  // Security: Validate file type
  const fileName = file.name.toLowerCase();
  const isCsv = fileName.endsWith('.csv');
  const isXlsx = fileName.endsWith('.xlsx');
  
  if (!isCsv && !isXlsx) {
    return {
      headers: [],
      rows: [],
      errors: ['Invalid file type. Must be CSV or XLSX']
    };
  }

  const buffer = await file.arrayBuffer();

  if (isCsv) {
    const text = new TextDecoder().decode(buffer);
    const result = parseCsv(text);
    return {
      headers: result.headers,
      rows: result.rows,
      errors: result.errors
    };
  } else {
    // Excel parsing - works client-side!
    const sheets = await getXlsxSheets(buffer);
    const basicResult = await parseXlsx(buffer);
    
    return {
      headers: basicResult.headers,
      rows: basicResult.rows,
      errors: basicResult.errors,
      sheets: sheets,
      fileType: 'xlsx',
      requiresAdvancedMapping: true
    };
  }
}

/**
 * Parse from URL client-side (replaces /api/parse for URL imports)
 */
export async function parseUrlClient(url: string): Promise<ParseResult> {
  const importResult = await importFromUrl(url);
  
  if (!importResult.success) {
    return {
      headers: [],
      rows: [],
      errors: [importResult.error || 'Failed to import from URL']
    };
  }

  // Parse the imported data
  if (importResult.contentType?.includes('text/csv')) {
    const result = parseCsv(importResult.data!);
    return {
      headers: result.headers,
      rows: result.rows,
      errors: result.errors
    };
  } else if (importResult.contentType?.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
    // Convert base64 to buffer for XLSX parsing
    const base64Data = importResult.data!;
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const buffer = bytes.buffer;
    
    const sheets = await getXlsxSheets(buffer);
    const result = await parseXlsx(buffer);
    
    return {
      headers: result.headers,
      rows: result.rows,
      errors: result.errors,
      sheets: sheets,
      fileType: 'xlsx',
      requiresAdvancedMapping: true
    };
  } else {
    return {
      headers: [],
      rows: [],
      errors: ['Unsupported content type from URL']
    };
  }
}

