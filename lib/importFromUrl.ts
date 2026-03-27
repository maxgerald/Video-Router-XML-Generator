/**
 * Import data from URLs (Google Sheets, Excel Online, etc.)
 */

import { MAX_IMPORT_BYTES, IMPORT_FETCH_TIMEOUT_MS, formatImportSizeError } from '@/lib/importConstants';

export interface UrlImportResult {
  success: boolean;
  data?: string;
  contentType?: string;
  error?: string;
}

// Security: Allowed domains for URL imports
const ALLOWED_DOMAINS = [
  'docs.google.com',
  'drive.google.com',
  'office.com',
  '1drv.ms',
];

const timeoutSignal = () => AbortSignal.timeout(IMPORT_FETCH_TIMEOUT_MS);

function isOversizedContentLengthHeader(len: string | null): boolean {
  if (!len) return false;
  const n = parseInt(len, 10);
  return !Number.isNaN(n) && n > MAX_IMPORT_BYTES;
}

/**
 * Best-effort HEAD check: reject oversize or clearly wrong type before downloading the body (E4 / T4.14).
 */
async function prefetchDirectUrlMetadata(url: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const head = await fetch(url, { method: 'HEAD', signal: timeoutSignal() });
    if (!head.ok) {
      return { ok: true };
    }
    if (isOversizedContentLengthHeader(head.headers.get('content-length'))) {
      return { ok: false, error: formatImportSizeError() };
    }
    return { ok: true };
  } catch {
    return { ok: true };
  }
}

/**
 * Validate URL for security
 */
function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    
    // Only allow HTTPS URLs
    if (urlObj.protocol !== 'https:') {
      return false;
    }
    
    // Check if domain is allowed
    const isAllowedDomain = ALLOWED_DOMAINS.some(domain => 
      urlObj.hostname === domain || urlObj.hostname.endsWith(`.${domain}`)
    );
    
    return isAllowedDomain;
  } catch {
    return false;
  }
}

/**
 * Detect if a URL is a Google Sheets link
 */
export function isGoogleSheetsUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname === 'docs.google.com' && 
           urlObj.pathname.includes('/spreadsheets/');
  } catch {
    return false;
  }
}

/**
 * Detect if a URL is an Excel Online link
 */
export function isExcelOnlineUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname === 'office.com' && 
           (urlObj.pathname.includes('/excel/') || urlObj.pathname.includes('/xlsx'));
  } catch {
    return false;
  }
}

/**
 * Convert Google Sheets URL to CSV export URL
 * Handles various Google Sheets URL formats:
 * - https://docs.google.com/spreadsheets/d/{ID}/edit#gid={GID}
 * - https://docs.google.com/spreadsheets/d/{ID}/edit?gid={GID}
 * - https://docs.google.com/spreadsheets/d/{ID}/edit?usp=sharing#gid={GID}
 * - https://docs.google.com/spreadsheets/d/{ID}/edit (defaults to gid=0)
 */
export function convertGoogleSheetsToCsvUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    
    // Extract spreadsheet ID from various Google Sheets URL formats
    const pathParts = urlObj.pathname.split('/');
    const spreadsheetIndex = pathParts.findIndex(part => part === 'd');
    
    if (spreadsheetIndex === -1 || spreadsheetIndex + 1 >= pathParts.length) {
      return null;
    }
    
    const spreadsheetId = pathParts[spreadsheetIndex + 1];
    
    // Extract sheet ID (gid) from URL
    // Check hash fragment first (e.g., #gid=123456789)
    let sheetId = '0'; // Default to first sheet (gid=0)
    
    // Check hash fragment for gid
    if (urlObj.hash) {
      const hashMatch = urlObj.hash.match(/[#&]gid=(\d+)/);
      if (hashMatch && hashMatch[1]) {
        sheetId = hashMatch[1];
      }
    }
    
    // Check query string for gid (e.g., ?gid=123456789)
    if (sheetId === '0' && urlObj.search) {
      const queryMatch = urlObj.search.match(/[?&]gid=(\d+)/);
      if (queryMatch && queryMatch[1]) {
        sheetId = queryMatch[1];
      }
    }
    
    // Return CSV export URL with the extracted or default sheet ID
    return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${sheetId}`;
  } catch {
    return null;
  }
}

/**
 * Import data from a URL
 */
export async function importFromUrl(url: string): Promise<UrlImportResult> {
  try {
    // Security: Validate URL
    if (!isValidUrl(url)) {
      return {
        success: false,
        error: 'Invalid or unsupported URL. Only HTTPS URLs from trusted domains are allowed.'
      };
    }
    // Handle Google Sheets URLs
    if (isGoogleSheetsUrl(url)) {
      const csvUrl = convertGoogleSheetsToCsvUrl(url);
      if (!csvUrl) {
        return {
          success: false,
          error: 'Could not extract spreadsheet ID from Google Sheets URL. Make sure the URL is valid.'
        };
      }
      
      const response = await fetch(csvUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Videohub-XML-Builder/1.0'
        },
        // Security: Set timeout to prevent hanging requests
        signal: AbortSignal.timeout(30000) // 30 seconds
      });
      
      if (!response.ok) {
        return {
          success: false,
          error: 'Could not access Google Sheets. Make sure the sheet is publicly accessible or shared with "Anyone with the link can view".'
        };
      }
      
      // Security: Check content length
      const contentLength = response.headers.get('content-length');
      if (isOversizedContentLengthHeader(contentLength)) {
        return {
          success: false,
          error: formatImportSizeError(),
        };
      }

      const csvData = await response.text();

      if (csvData.length > MAX_IMPORT_BYTES) {
        return {
          success: false,
          error: formatImportSizeError(),
        };
      }
      return {
        success: true,
        data: csvData,
        contentType: 'text/csv'
      };
    }
    
    // Handle Excel Online URLs
    if (isExcelOnlineUrl(url)) {
      return {
        success: false,
        error: 'Excel Online private files are not supported yet. Please download the file and upload it directly, or make it publicly accessible.'
      };
    }
    
    // Handle direct file URLs
    const pre = await prefetchDirectUrlMetadata(url);
    if (!pre.ok && pre.error) {
      return { success: false, error: pre.error };
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Videohub-XML-Builder/1.0',
      },
      signal: timeoutSignal(),
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Failed to fetch URL: ${response.status} ${response.statusText}`,
      };
    }

    const contentLength = response.headers.get('content-length');
    if (isOversizedContentLengthHeader(contentLength)) {
      return {
        success: false,
        error: formatImportSizeError(),
      };
    }
    
    const contentType = response.headers.get('content-type') || '';
    
    // Handle CSV files
    if (contentType.includes('text/csv') || url.toLowerCase().endsWith('.csv')) {
      const csvData = await response.text();
      return {
        success: true,
        data: csvData,
        contentType: 'text/csv'
      };
    }
    
    // Handle Excel files
    if (contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') || 
        url.toLowerCase().endsWith('.xlsx')) {
      const arrayBuffer = await response.arrayBuffer();
      return {
        success: true,
        data: Buffer.from(arrayBuffer).toString('base64'),
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      };
    }
    
    return {
      success: false,
      error: 'Unsupported file type. Please provide a CSV or XLSX file.'
    };
    
  } catch (error) {
    const name = error instanceof Error ? error.name : '';
    const msg = error instanceof Error ? error.message : '';
    if (name === 'TimeoutError' || /aborted|timeout/i.test(msg)) {
      return {
        success: false,
        error:
          'The download timed out after 30 seconds. Try a smaller file, check the link, or download manually and use Upload.',
      };
    }
    return {
      success: false,
      error: `Failed to import from URL: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
