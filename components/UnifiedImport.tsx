'use client';

import React, { useCallback, useState, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Upload, FileText, AlertCircle, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { isGoogleSheetsUrl, isExcelOnlineUrl } from '@/lib/importFromUrl';
import { MAX_IMPORT_BYTES, MAX_IMPORT_MB } from '@/lib/importConstants';

/** Optional DOM ids for keyboard / skip-link reachability (PRD E2 / T2.11). */
export interface UnifiedImportDomIds {
  card?: string;
  urlInput?: string;
  urlSubmit?: string;
  browseButton?: string;
}

interface UnifiedImportProps {
  onFileSelect: (file: File) => void;
  onUrlImport: (url: string) => void;
  isFileLoading?: boolean;
  isUrlLoading?: boolean;
  /** Shown under the file drop zone while loading (E4). */
  fileLoadingHint?: string;
  /** Shown near the URL button while loading (E4). */
  urlLoadingHint?: string;
  acceptedTypes?: string[];
  maxSize?: number;
  domIds?: UnifiedImportDomIds;
}

export function UnifiedImport({ 
  onFileSelect, 
  onUrlImport,
  isFileLoading = false,
  isUrlLoading = false,
  fileLoadingHint,
  urlLoadingHint,
  acceptedTypes = ['.csv', '.xlsx'],
  maxSize = MAX_IMPORT_BYTES,
  domIds,
}: UnifiedImportProps) {
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [urlType, setUrlType] = useState<'unknown' | 'google-sheets' | 'excel-online' | 'direct'>('unknown');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setUrlError(null);
    
    if (value.trim()) {
      if (isGoogleSheetsUrl(value)) {
        setUrlType('google-sheets');
      } else if (isExcelOnlineUrl(value)) {
        setUrlType('excel-online');
      } else if (value.toLowerCase().match(/\.(csv|xlsx)$/)) {
        setUrlType('direct');
      } else {
        setUrlType('unknown');
      }
    } else {
      setUrlType('unknown');
    }
  };

  const handleUrlImport = () => {
    if (!url.trim()) {
      setUrlError('Please enter a URL');
      return;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      setUrlError('Please enter a valid URL');
      return;
    }

    // Check for unsupported URL types
    if (urlType === 'excel-online') {
      setUrlError('Excel Online private files are not supported yet. Please download the file and upload it directly.');
      return;
    }

    if (urlType === 'unknown') {
      setUrlError('Unsupported URL type. Please provide a Google Sheets URL or direct link to a CSV/XLSX file.');
      return;
    }

    onUrlImport(url);
  };

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setFileError(null);

    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setFileError(`File is too large. Maximum size is ${MAX_IMPORT_MB}MB.`);
      } else if (rejection.errors[0]?.code === 'file-invalid-type') {
        setFileError('Invalid file type. Please upload a CSV or XLSX file.');
      } else {
        setFileError('File upload failed. Please try again.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect, maxSize]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxSize,
    multiple: false
  });

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      // Validate file size
      if (file.size > maxSize) {
        setFileError(`File is too large. Maximum size is ${MAX_IMPORT_MB}MB.`);
        return;
      }
      // Validate file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!acceptedTypes.includes(fileExtension)) {
        setFileError('Invalid file type. Please upload a CSV or XLSX file.');
        return;
      }
      onFileSelect(file);
    }
  };

  const getUrlTypeMessage = () => {
    switch (urlType) {
      case 'google-sheets':
        return {
          icon: <CheckCircle className="h-4 w-4 text-green-500" />,
          message: 'Google Sheets detected - will be converted to CSV',
          className: 'text-green-600'
        };
      case 'excel-online':
        return {
          icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
          message: 'Excel Online detected - private files not supported',
          className: 'text-yellow-600'
        };
      case 'direct':
        return {
          icon: <CheckCircle className="h-4 w-4 text-green-500" />,
          message: 'Direct file link detected',
          className: 'text-green-600'
        };
      default:
        return null;
    }
  };

  const urlTypeInfo = getUrlTypeMessage();

  return (
    <Card id={domIds?.card} className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Upload className="h-5 w-5" />
          <span>Import Data</span>
        </CardTitle>
        <CardDescription>
          Upload a file from your computer or paste a link to import your data
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* URL Import Section - Left */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <LinkIcon className="h-4 w-4" />
              <span>Import from Link</span>
            </h3>
            <div className="space-y-2">
              <Input
                id={domIds?.urlInput}
                type="url"
                placeholder="https://docs.google.com/spreadsheets/d/... or direct CSV/XLSX link"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="w-full"
                disabled={isUrlLoading}
              />
              
              {urlTypeInfo && (
                <div className={`flex items-center space-x-2 text-sm ${urlTypeInfo.className}`}>
                  {urlTypeInfo.icon}
                  <span>{urlTypeInfo.message}</span>
                </div>
              )}
              
              {urlError && (
                <div className="flex items-center space-x-2 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span>{urlError}</span>
                </div>
              )}
              
              <Button
                id={domIds?.urlSubmit}
                onClick={handleUrlImport}
                disabled={isUrlLoading || !url.trim() || urlType === 'unknown'}
                className="w-full"
              >
                {isUrlLoading ? urlLoadingHint || 'Importing…' : 'Import from URL'}
              </Button>
              {isUrlLoading && (
                <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
                  {urlLoadingHint || 'Importing…'}
                </p>
              )}
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Supported:</strong></p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Google Sheets (public or link-shared)</li>
                <li>Direct links to CSV/XLSX files</li>
              </ul>
              <p className="mt-2"><strong>Not supported:</strong> Excel Online private files</p>
            </div>
          </div>

          {/* File Upload Section - Right */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Upload File</h3>
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
                ${fileError ? 'border-destructive bg-destructive/5' : ''}
                hover:border-primary hover:bg-primary/5
              `}
            >
              <input {...getInputProps()} />
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileInputChange}
                className="hidden"
              />
              
              <div className="flex flex-col items-center space-y-3">
                <div className="p-3 rounded-full bg-muted">
                  <Upload className="h-6 w-6 text-muted-foreground" />
                </div>
                
                <div>
                  <h4 className="text-base font-semibold">
                    {isDragActive ? 'Drop your file here' : 'Drag and drop your file'}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse your computer
                  </p>
                </div>
                
                <Button
                  id={domIds?.browseButton}
                  type="button"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBrowseClick();
                  }}
                  disabled={isFileLoading}
                >
                  Browse Files
                </Button>
                
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>CSV, XLSX files up to {MAX_IMPORT_MB}MB</span>
                </div>
                
                {fileError && (
                  <div className="flex items-center space-x-2 text-destructive text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>{fileError}</span>
                  </div>
                )}
                
                {isFileLoading && (
                  <div className="text-sm text-muted-foreground" role="status" aria-live="polite">
                    {fileLoadingHint || 'Processing file…'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
