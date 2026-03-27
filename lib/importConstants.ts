/** Single limit for file upload, URL download, and dropzone (E4 / T4.02). */
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;

export const MAX_IMPORT_MB = MAX_IMPORT_BYTES / (1024 * 1024);

/** Client and server fetch timeout for `/api/parse` and URL imports (T4.13). */
export const IMPORT_FETCH_TIMEOUT_MS = 30_000;

export function formatImportSizeError(): string {
  return `File too large. Maximum size is ${MAX_IMPORT_MB}MB.`;
}
