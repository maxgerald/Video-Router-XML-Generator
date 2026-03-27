import { NextRequest, NextResponse } from 'next/server';
import { parseCsv } from '@/lib/parseCsv';
import { parseXlsx, getXlsxSheets } from '@/lib/parseXlsx';
import { importFromUrl } from '@/lib/importFromUrl';
import { MAX_IMPORT_BYTES, MAX_IMPORT_MB } from '@/lib/importConstants';
import type { ParseErrorCode } from '@/lib/parseApiClient';

const ALLOWED_FILE_TYPES = ['csv', 'xlsx'];
const ALLOWED_MIME_TYPES = [
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

function jsonError(
  status: number,
  message: string,
  code: ParseErrorCode
): NextResponse {
  return NextResponse.json({ error: message, code }, { status });
}

/** Structured logs only on the server — no row/cell payload (E4 / T4.15). */
function logParseFailure(code: ParseErrorCode, detail: string) {
  console.error(
    JSON.stringify({
      scope: 'api/parse',
      code,
      detail,
      t: new Date().toISOString(),
    })
  );
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type');

    // Handle file upload
    if (contentType?.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File;
      const type = formData.get('type') as string;
      const sheetIndexRaw = formData.get('sheetIndex');
      let sheetIndex: number | undefined;
      if (sheetIndexRaw != null && sheetIndexRaw !== '') {
        const n = parseInt(String(sheetIndexRaw), 10);
        if (!Number.isNaN(n) && n >= 0) {
          sheetIndex = n;
        }
      }

      if (!file) {
        logParseFailure('NO_FILE', 'missing file field');
        return jsonError(400, 'No file provided', 'NO_FILE');
      }

      if (file.size > MAX_IMPORT_BYTES) {
        logParseFailure('FILE_TOO_LARGE', `size=${file.size}`);
        return jsonError(
          400,
          `File too large. Maximum size is ${MAX_IMPORT_MB}MB`,
          'FILE_TOO_LARGE'
        );
      }

      if (!type || !ALLOWED_FILE_TYPES.includes(type)) {
        logParseFailure('INVALID_FILE_TYPE', String(type));
        return jsonError(400, 'Invalid file type. Must be CSV or XLSX', 'INVALID_FILE_TYPE');
      }

      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        logParseFailure('INVALID_MIME', file.type || 'empty');
        return jsonError(400, 'Invalid file format detected', 'INVALID_MIME');
      }

      const fileName = file.name.toLowerCase();
      const hasValidExtension =
        (type === 'csv' && fileName.endsWith('.csv')) ||
        (type === 'xlsx' && (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')));

      if (!hasValidExtension) {
        logParseFailure('EXTENSION_MISMATCH', fileName);
        return jsonError(400, 'File extension does not match file type', 'EXTENSION_MISMATCH');
      }

      const buffer = await file.arrayBuffer();

      if (type === 'csv') {
        const text = new TextDecoder().decode(buffer);
        const result = parseCsv(text);
        return NextResponse.json({
          headers: result.headers,
          rows: result.rows,
          errors: result.errors,
        });
      }

      const sheets = await getXlsxSheets(buffer);
      const basicResult = await parseXlsx(buffer, { sheetIndex });

      if (basicResult.errors.length > 0 && !basicResult.headers.length && !basicResult.rows.length) {
        logParseFailure('PARSE_FAILED', basicResult.errors[0] || 'xlsx parse');
        return jsonError(400, basicResult.errors[0] || 'Could not read this Excel file', 'PARSE_FAILED');
      }

      return NextResponse.json({
        headers: basicResult.headers,
        rows: basicResult.rows,
        errors: basicResult.errors,
        sheets,
        fileType: 'xlsx',
        multiSheet: sheets.filter((s) => s.hasData).length > 1,
        requiresAdvancedMapping: sheets.filter((s) => s.hasData).length > 1,
      });
    }

    // Handle URL import
    if (contentType?.includes('application/json')) {
      const body = await request.json();
      const { type, url, sheetIndex: sheetIndexBody } = body;

      if (type !== 'url' || !url) {
        logParseFailure('INVALID_JSON', 'url body');
        return jsonError(
          400,
          'Invalid request. Expected type "url" and url parameter',
          'INVALID_JSON'
        );
      }

      let sheetIndex: number | undefined;
      if (typeof sheetIndexBody === 'number' && sheetIndexBody >= 0) {
        sheetIndex = sheetIndexBody;
      }

      const importResult = await importFromUrl(url);

      if (!importResult.success) {
        logParseFailure('PARSE_FAILED', importResult.error || 'url import');
        return jsonError(400, importResult.error || 'Could not import from URL', 'PARSE_FAILED');
      }

      if (importResult.contentType?.includes('text/csv')) {
        const result = parseCsv(importResult.data!);
        return NextResponse.json({
          headers: result.headers,
          rows: result.rows,
          errors: result.errors,
        });
      }

      if (importResult.contentType?.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
        const buffer = Buffer.from(importResult.data!, 'base64');
        const ab = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
        const sheets = await getXlsxSheets(ab);
        const result = await parseXlsx(ab, { sheetIndex });
        if (result.errors.length > 0 && !result.headers.length && !result.rows.length) {
          logParseFailure('PARSE_FAILED', result.errors[0] || 'xlsx url');
          return jsonError(400, result.errors[0] || 'Could not read this Excel file', 'PARSE_FAILED');
        }
        return NextResponse.json({
          headers: result.headers,
          rows: result.rows,
          errors: result.errors,
          sheets,
          fileType: 'xlsx',
          multiSheet: sheets.filter((s) => s.hasData).length > 1,
        });
      }

      return jsonError(400, 'Unsupported content type from URL', 'INVALID_FILE_TYPE');
    }

    return jsonError(400, 'Invalid content type', 'INVALID_CONTENT_TYPE');
  } catch (error) {
    logParseFailure('INTERNAL', error instanceof Error ? error.message : 'unknown');
    return jsonError(500, 'Internal server error', 'INTERNAL');
  }
}
