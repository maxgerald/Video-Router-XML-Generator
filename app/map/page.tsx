/**
 * LEGACY CODE - NOT USED IN CURRENT FLOW
 * 
 * This file is from the previous multi-page workflow (Upload → Map → Review).
 * The application now uses a single-page architecture with inline three-column input.
 * 
 * Status: Kept for potential reuse in Phase 2/3 (advanced parsing, column detection)
 * Last Used: January 2025 (converted to single-page architecture)
 * 
 * See: docs/LEGACY-CODE.md for more information
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ColumnMapper } from '@/components/ColumnMapper';
import { MappingOptions, MappingOptions as MappingOptionsType } from '@/components/MappingOptions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, AlertCircle } from 'lucide-react';

interface ParsedData {
  headers: string[];
  rows: Array<Record<string, string>>;
  source: 'file' | 'url';
  filename?: string;
  url?: string;
}

export default function ColumnMapperPage() {
  const router = useRouter();
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mappingOptions, setMappingOptions] = useState<MappingOptionsType>({
    rangeOrientation: 'columns',
    ignoreVariableRows: false,
    variableRowCount: 0,
    specificRange: false,
    rangeStart: '',
    rangeEnd: ''
  });

  useEffect(() => {
    // Get parsed data from sessionStorage
    const storedData = sessionStorage.getItem('parsedData');
    if (storedData) {
      try {
        setParsedData(JSON.parse(storedData));
      } catch {
        setError('Failed to load parsed data. Please go back and try again.');
      }
    } else {
      setError('No data found. Please go back and upload your file first.');
    }
  }, []);

  const handleMappingComplete = useCallback((mapping: {
    input: string;
    output: string;
    label?: string;
  }) => {
    // Store mapping in sessionStorage
    sessionStorage.setItem('columnMapping', JSON.stringify(mapping));
    
    // Navigate to review page
    router.push('/review');
  }, [router]);

  const handleGoBack = () => {
    router.push('/');
  };

  const handleSwitchToAdvanced = useCallback(() => {
    // Store current data and options for advanced mapping
    sessionStorage.setItem('mappingOptions', JSON.stringify(mappingOptions));
    router.push('/');
  }, [mappingOptions, router]);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 text-destructive mb-4">
              <AlertCircle className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Error</h2>
            </div>
            <p className="text-sm text-destructive mb-4">{error}</p>
            <Button onClick={handleGoBack} variant="outline">
              Go Back to Upload
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!parsedData) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">Loading...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Map Columns</h1>
          <p className="text-muted-foreground">
            {parsedData.source === 'file' 
              ? `File: ${parsedData.filename}`
              : `URL: ${parsedData.url}`
            } • {parsedData.rows.length} rows detected
          </p>
        </div>
        <Button onClick={handleGoBack} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Upload
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column Mapping */}
        <div className="lg:col-span-2">
          <ColumnMapper
            headers={parsedData.headers}
            rows={parsedData.rows}
            onMappingComplete={handleMappingComplete}
            mappingOptions={mappingOptions}
          />
        </div>

        {/* Mapping Options */}
        <div className="lg:col-span-1">
          <MappingOptions
            options={mappingOptions}
            onOptionsChange={setMappingOptions}
            onSwitchToAdvanced={handleSwitchToAdvanced}
          />
        </div>
      </div>
    </div>
  );
}
