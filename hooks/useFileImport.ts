'use client';

import { useCallback, useRef, useState } from 'react';
import { MAX_IMPORT_BYTES, IMPORT_FETCH_TIMEOUT_MS, formatImportSizeError } from '@/lib/importConstants';
import { userMessageForParseResponse, userMessageForImportNetworkError } from '@/lib/parseApiClient';

export interface ParseSheetMeta {
  name: string;
  index: number;
  hasData: boolean;
}

export interface UseFileImportParams {
  openImportWizard: (headers: string[], rows: Array<Record<string, string>>) => void;
  setError: (message: string | null) => void;
  setShowImportTemplateHelp: (show: boolean) => void;
}

/** File + URL import, multi-sheet picker, and loading hints (E6 / T6.08). */
export function useFileImport({
  openImportWizard,
  setError,
  setShowImportTemplateHelp,
}: UseFileImportParams) {
  const pendingImportFileRef = useRef<File | null>(null);
  const sheetPickSourceRef = useRef<'file' | 'url' | null>(null);
  const pendingImportUrlRef = useRef<string | null>(null);
  const [sheetPickerOpen, setSheetPickerOpen] = useState(false);
  const [sheetPickerSheets, setSheetPickerSheets] = useState<ParseSheetMeta[]>([]);
  const [fileImportHint, setFileImportHint] = useState<string | undefined>();
  const [urlImportHint, setUrlImportHint] = useState<string | undefined>();
  const [isFileImporting, setIsFileImporting] = useState(false);
  const [isUrlImporting, setIsUrlImporting] = useState(false);

  const handleFileUpload = useCallback(
    async (file: File) => {
      setFileImportHint(undefined);
      if (file.size > MAX_IMPORT_BYTES) {
        setError(formatImportSizeError());
        setShowImportTemplateHelp(true);
        return;
      }
      setIsFileImporting(true);
      setError(null);
      setShowImportTemplateHelp(false);
      setFileImportHint('Reading file…');

      try {
        const fileName = file.name.toLowerCase();
        const fileType = fileName.endsWith('.csv')
          ? 'csv'
          : fileName.endsWith('.xlsx') || fileName.endsWith('.xls')
            ? 'xlsx'
            : 'csv';

        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', fileType);

        if (fileType === 'xlsx') {
          setFileImportHint('Parsing spreadsheet…');
        }

        const response = await fetch('/api/parse', {
          method: 'POST',
          body: formData,
          signal: AbortSignal.timeout(IMPORT_FETCH_TIMEOUT_MS),
        });

        const body = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(userMessageForParseResponse(response.status, body));
        }

        if (!body.headers || !Array.isArray(body.rows)) {
          throw new Error('The server returned unexpected data. Try exporting CSV from your spreadsheet app.');
        }

        const multi =
          body.fileType === 'xlsx' &&
          body.multiSheet === true &&
          Array.isArray(body.sheets) &&
          body.sheets.filter((s: { hasData?: boolean }) => s.hasData).length > 1;

        if (multi && fileType === 'xlsx') {
          pendingImportFileRef.current = file;
          sheetPickSourceRef.current = 'file';
          setSheetPickerSheets(
            body.sheets.map((s: { name: string; index: number; hasData: boolean }) => ({
              name: s.name,
              index: s.index,
              hasData: s.hasData,
            }))
          );
          setSheetPickerOpen(true);
          return;
        }

        openImportWizard(body.headers, body.rows);
      } catch (error) {
        const msg =
          error instanceof Error
            ? userMessageForImportNetworkError(error) || error.message
            : 'Failed to import file';
        setError(msg);
        setShowImportTemplateHelp(true);
      } finally {
        setIsFileImporting(false);
        setFileImportHint(undefined);
      }
    },
    [openImportWizard, setError, setShowImportTemplateHelp]
  );

  const handleUrlImport = useCallback(
    async (url: string) => {
      setUrlImportHint(undefined);
      setIsUrlImporting(true);
      setError(null);
      setShowImportTemplateHelp(false);
      setUrlImportHint('Fetching link…');

      try {
        const response = await fetch('/api/parse', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'url',
            url,
          }),
          signal: AbortSignal.timeout(IMPORT_FETCH_TIMEOUT_MS),
        });

        const body = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(userMessageForParseResponse(response.status, body));
        }

        if (!body.headers || !Array.isArray(body.rows)) {
          throw new Error('The server returned unexpected data. Try a CSV export link.');
        }

        const multi =
          body.fileType === 'xlsx' &&
          body.multiSheet === true &&
          Array.isArray(body.sheets) &&
          body.sheets.filter((s: { hasData?: boolean }) => s.hasData).length > 1;

        if (multi) {
          sheetPickSourceRef.current = 'url';
          pendingImportUrlRef.current = url;
          setSheetPickerSheets(
            body.sheets.map((s: { name: string; index: number; hasData: boolean }) => ({
              name: s.name,
              index: s.index,
              hasData: s.hasData,
            }))
          );
          setSheetPickerOpen(true);
          return;
        }

        openImportWizard(body.headers, body.rows);
      } catch (error) {
        const msg =
          error instanceof Error
            ? userMessageForImportNetworkError(error) || error.message
            : 'Failed to import from URL';
        setError(msg);
        setShowImportTemplateHelp(true);
      } finally {
        setIsUrlImporting(false);
        setUrlImportHint(undefined);
      }
    },
    [openImportWizard, setError, setShowImportTemplateHelp]
  );

  const handleSheetPicked = useCallback(
    async (sheetIndex: number) => {
      setSheetPickerOpen(false);
      setShowImportTemplateHelp(false);
      const src = sheetPickSourceRef.current;
      const file = pendingImportFileRef.current;
      const importUrl = pendingImportUrlRef.current;
      pendingImportFileRef.current = null;
      pendingImportUrlRef.current = null;
      sheetPickSourceRef.current = null;

      try {
        if (src === 'file' && file) {
          setIsFileImporting(true);
          setFileImportHint('Parsing selected sheet…');
          const fd = new FormData();
          fd.append('file', file);
          fd.append('type', 'xlsx');
          fd.append('sheetIndex', String(sheetIndex));
          const res = await fetch('/api/parse', {
            method: 'POST',
            body: fd,
            signal: AbortSignal.timeout(IMPORT_FETCH_TIMEOUT_MS),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(userMessageForParseResponse(res.status, data));
          }
          if (!data.headers || !Array.isArray(data.rows)) {
            throw new Error('Could not read that worksheet. Pick another sheet or export CSV.');
          }
          openImportWizard(data.headers, data.rows);
        } else if (src === 'url' && importUrl) {
          setIsUrlImporting(true);
          setUrlImportHint('Downloading worksheet…');
          const res = await fetch('/api/parse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'url', url: importUrl, sheetIndex }),
            signal: AbortSignal.timeout(IMPORT_FETCH_TIMEOUT_MS),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(userMessageForParseResponse(res.status, data));
          }
          if (!data.headers || !Array.isArray(data.rows)) {
            throw new Error('Could not read that worksheet. Try another sheet or upload the file.');
          }
          openImportWizard(data.headers, data.rows);
        }
      } catch (e) {
        setError(e instanceof Error ? userMessageForImportNetworkError(e) || e.message : 'Failed to load sheet');
        setShowImportTemplateHelp(true);
      } finally {
        setIsFileImporting(false);
        setIsUrlImporting(false);
        setFileImportHint(undefined);
        setUrlImportHint(undefined);
      }
    },
    [openImportWizard, setError, setShowImportTemplateHelp]
  );

  const onSheetPickerOpenChange = useCallback((open: boolean) => {
    if (!open) {
      pendingImportFileRef.current = null;
      pendingImportUrlRef.current = null;
      sheetPickSourceRef.current = null;
    }
    setSheetPickerOpen(open);
  }, []);

  return {
    fileImportHint,
    urlImportHint,
    isFileImporting,
    isUrlImporting,
    sheetPickerOpen,
    sheetPickerSheets,
    onSheetPickerOpenChange,
    handleFileUpload,
    handleUrlImport,
    handleSheetPicked,
  };
}
