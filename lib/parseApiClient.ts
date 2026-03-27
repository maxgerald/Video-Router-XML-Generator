/**
 * Map `/api/parse` HTTP status + JSON body to user-facing copy (E4 / T4.03).
 */

export interface ParseApiErrorBody {
  error?: string;
  code?: ParseErrorCode;
}

export type ParseErrorCode =
  | 'NO_FILE'
  | 'FILE_TOO_LARGE'
  | 'INVALID_FILE_TYPE'
  | 'INVALID_MIME'
  | 'EXTENSION_MISMATCH'
  | 'INVALID_JSON'
  | 'INVALID_CONTENT_TYPE'
  | 'PARSE_FAILED'
  | 'INTERNAL';

export function userMessageForParseResponse(status: number, body: ParseApiErrorBody | null): string {
  const raw = body?.error?.trim();
  const code = body?.code;

  if (status === 400) {
    if (code === 'FILE_TOO_LARGE' || raw?.toLowerCase().includes('too large')) {
      return raw || 'That file is over the 10MB limit. Try a smaller export or split the sheet.';
    }
    if (code === 'INVALID_FILE_TYPE' || code === 'INVALID_MIME' || code === 'EXTENSION_MISMATCH') {
      return raw || 'Only CSV or XLSX imports are supported. Check the file type and try again.';
    }
    if (code === 'NO_FILE') {
      return 'No file was uploaded. Choose a file and try again.';
    }
    if (code === 'INVALID_JSON') {
      return raw || 'That import request was not valid. Refresh the page and try again.';
    }
    return raw || 'The file could not be imported. Check the format and try again.';
  }

  if (status === 413) {
    return raw || 'The file is too large for the server (10MB max). Export a smaller CSV or XLSX.';
  }

  if (status === 415) {
    return raw || 'This content type is not supported. Use CSV or XLSX.';
  }

  if (status >= 500) {
    return 'The server could not parse this file right now. Try again in a moment, or export CSV from your spreadsheet app.';
  }

  return raw || `Import failed (${status}). Try again or use a CSV export.`;
}

/** Map network / AbortError to friendly text (T4.13). */
export function userMessageForImportNetworkError(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === 'AbortError' || /aborted|timeout/i.test(err.message)) {
      return 'The import timed out after 30 seconds. Check your connection, try a smaller file, or download the sheet as CSV and upload it instead.';
    }
    return err.message;
  }
  return 'Import failed. Check your connection and try again.';
}
