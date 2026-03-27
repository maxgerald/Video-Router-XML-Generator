/**
 * LEGACY CODE - NOT USED IN CURRENT FLOW
 * 
 * This file is from the previous multi-page workflow (Upload → Map → Review).
 * The application now uses a single-page architecture with inline validation and preview.
 * 
 * Status: Kept for potential reuse in Phase 2/3 (review UI patterns, validation display)
 * Last Used: January 2025 (converted to single-page architecture)
 * 
 * See: docs/LEGACY-CODE.md for more information
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { DataPreview } from '@/components/DataPreview';
import { ArrowLeft, Download, AlertCircle, CheckCircle } from 'lucide-react';
import { VIDEOHUB_MODELS, getVideohubModel, createCustomModel } from '@/lib/models';
import { validateMapping, getRouteSummary } from '@/lib/validateMapping';
import { useDebounce } from '@/hooks/useDebounce';

interface ParsedData {
  headers: string[];
  rows: Array<Record<string, string>>;
  source: 'file' | 'url';
  filename?: string;
  url?: string;
}

interface ColumnMapping {
  input: string;
  output: string;
  label?: string;
}

export default function ReviewAndGeneratePage() {
  const router = useRouter();
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [customInputs, setCustomInputs] = useState<string>('');
  const [customOutputs, setCustomOutputs] = useState<string>('');
  const [validation, setValidation] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get parsed data and mapping from sessionStorage
    const storedData = sessionStorage.getItem('parsedData');
    const storedMapping = sessionStorage.getItem('columnMapping');

    if (storedData && storedMapping) {
      try {
        setParsedData(JSON.parse(storedData));
        setColumnMapping(JSON.parse(storedMapping));
      } catch {
        setError('Failed to load data. Please go back and try again.');
      }
    } else {
      setError('No data found. Please go back and upload your file first.');
    }
  }, []);

  // Debounce custom inputs/outputs to avoid excessive validation during typing
  const debouncedCustomInputs = useDebounce(customInputs, 500);
  const debouncedCustomOutputs = useDebounce(customOutputs, 500);

  // Memoize model to avoid recalculation
  const model = useMemo(() => {
    if (!selectedModel) return null;
    
    if (selectedModel === 'custom') {
      const inputs = parseInt(debouncedCustomInputs) || 0;
      const outputs = parseInt(debouncedCustomOutputs) || 0;
      if (inputs > 0 && outputs > 0) {
        return createCustomModel(inputs, outputs);
      }
      return null;
    } else {
      return getVideohubModel(selectedModel);
    }
  }, [selectedModel, debouncedCustomInputs, debouncedCustomOutputs]);

  // Re-validate when model or data changes (with debouncing for custom inputs)
  useEffect(() => {
    if (!parsedData || !columnMapping || !model) {
      setValidation(null);
      return;
    }

    // For dropdown changes (selectedModel), validate immediately
    // For custom inputs, debouncing is handled by useDebounce hook
    const result = validateMapping(parsedData.rows, columnMapping, model);
    setValidation(result);
  }, [parsedData, columnMapping, model]);

  const handleGenerateXml = async () => {
    if (!parsedData || !columnMapping || !selectedModel || !validation || validation.validRoutes.length === 0) {
      if (!validation || validation.validRoutes.length === 0) {
        setError('No valid routes to generate. Please fix validation errors first.');
      }
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      let modelKey = selectedModel;
      let model;
      
      if (selectedModel === 'custom') {
        const inputs = parseInt(customInputs) || 0;
        const outputs = parseInt(customOutputs) || 0;
        if (inputs > 0 && outputs > 0) {
          model = createCustomModel(inputs, outputs);
          modelKey = model.key;
        } else {
          setError('Please enter valid input and output counts for custom configuration');
          setIsGenerating(false);
          return;
        }
      }

      // Convert validated routes to the format expected by the API
      const routes = validation.validRoutes.map((route: { input: number; output: number; label?: string }) => ({
        input: route.input,
        output: route.output,
        label: route.label || `Route ${route.input}->${route.output}`
      }));

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          routes: routes,
          modelKey: modelKey
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Generation failed: ${response.statusText}`);
      }

      // Get filename from response headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : 'videohub_routing.xml';

      // Create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      setError(error instanceof Error ? error.message : 'XML generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGoBack = () => {
    router.push('/map');
  };

  const handleStartOver = () => {
    sessionStorage.removeItem('parsedData');
    sessionStorage.removeItem('columnMapping');
    router.push('/');
  };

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
            <div className="flex space-x-2">
              <Button onClick={handleGoBack} variant="outline">
                Go Back
              </Button>
              <Button onClick={handleStartOver} variant="outline">
                Start Over
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!parsedData || !columnMapping) {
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

  const summary = validation ? getRouteSummary(validation.validRoutes) : null;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Review & Generate</h1>
          <p className="text-muted-foreground">
            {parsedData.source === 'file' 
              ? `File: ${parsedData.filename}`
              : `URL: ${parsedData.url}`
            } • {parsedData.rows.length} rows
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleGoBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button onClick={handleStartOver} variant="outline">
            Start Over
          </Button>
        </div>
      </div>

      {/* Top Row: Configuration, Validation, Generate XML */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Videohub Model
              </label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {VIDEOHUB_MODELS.map((model) => (
                    <SelectItem key={model.key} value={model.key}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedModel === 'custom' && (
              <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                <div className="text-sm font-medium">Custom Configuration</div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium mb-1 block">
                      Input Count
                    </label>
                    <Input
                      type="number"
                      min="1"
                      value={customInputs}
                      onChange={(e) => setCustomInputs(e.target.value)}
                      placeholder="e.g., 16"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block">
                      Output Count
                    </label>
                    <Input
                      type="number"
                      min="1"
                      value={customOutputs}
                      onChange={(e) => setCustomOutputs(e.target.value)}
                      placeholder="e.g., 16"
                    />
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Enter the number of inputs and outputs for your custom Videohub configuration. No upper limit.
                </div>
              </div>
            )}

            <div className="space-y-2 text-sm">
              <div><strong>Input:</strong> {columnMapping.input}</div>
              <div><strong>Output:</strong> {columnMapping.output}</div>
              {columnMapping.label && (
                <div><strong>Label:</strong> {columnMapping.label}</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Validation Results */}
        {validation && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {validation.isValid ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-destructive" />
                )}
                <span>Validation</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {validation.errors.length > 0 && (
                <div className="space-y-3">
                  {/* Summary Headlines */}
                  {(() => {
                    const inputErrors = validation.errors.filter((error: string) => 
                      error.includes('Input port') && error.includes('out of range')
                    );
                    const outputErrors = validation.errors.filter((error: string) => 
                      error.includes('Output port') && error.includes('out of range')
                    );
                    const otherErrors = validation.errors.filter((error: string) => 
                      !error.includes('out of range')
                    );

                    return (
                      <>
                        {inputErrors.length > 0 && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm font-semibold text-red-800">
                              ⚠️ Imported Data has more Inputs than Selected Device
                            </p>
                            <p className="text-xs text-red-600 mt-1">
                              {inputErrors.length} input port{inputErrors.length > 1 ? 's' : ''} exceed the device limit
                            </p>
                          </div>
                        )}
                        
                        {outputErrors.length > 0 && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm font-semibold text-red-800">
                              ⚠️ Imported Data has more Outputs than Selected Device
                            </p>
                            <p className="text-xs text-red-600 mt-1">
                              {outputErrors.length} output port{outputErrors.length > 1 ? 's' : ''} exceed the device limit
                            </p>
                          </div>
                        )}

                        {otherErrors.length > 0 && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm font-semibold text-red-800">
                              ⚠️ Data Validation Issues
                            </p>
                            <p className="text-xs text-red-600 mt-1">
                              {otherErrors.length} validation error{otherErrors.length > 1 ? 's' : ''} found
                            </p>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Detailed Error List */}
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-destructive">Detailed Errors:</p>
                    <ul className="text-sm text-destructive space-y-1">
                      {validation.errors.slice(0, 5).map((error: string, index: number) => (
                        <li key={index}>• {error}</li>
                      ))}
                      {validation.errors.length > 5 && (
                        <li>• ... and {validation.errors.length - 5} more</li>
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {validation.warnings.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-yellow-600">Warnings:</p>
                  <ul className="text-sm text-yellow-600 space-y-1">
                    {validation.warnings.slice(0, 3).map((warning: string, index: number) => (
                      <li key={index}>• {warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              {validation.isValid && summary && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-green-600">Summary:</p>
                  <div className="text-sm text-green-600 space-y-1">
                    <div>• {summary.count} valid routes</div>
                    <div>• Inputs: {summary.minInput}-{summary.maxInput}</div>
                    <div>• Outputs: {summary.minOutput}-{summary.maxOutput}</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Generate XML */}
        <Card>
          <CardContent className="p-6">
            <Button
              onClick={handleGenerateXml}
              disabled={
                !selectedModel || 
                !validation || 
                validation.validRoutes.length === 0 || 
                isGenerating ||
                (selectedModel === 'custom' && (!customInputs || !customOutputs))
              }
              className="w-full"
              size="lg"
            >
              <Download className="h-4 w-4 mr-2" />
              {isGenerating ? 'Generating...' : 'Generate XML'}
            </Button>
            {!selectedModel && (
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Please select a Videohub model first
              </p>
            )}
            {selectedModel === 'custom' && (!customInputs || !customOutputs) && (
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Please enter input and output counts for custom configuration
              </p>
            )}
            {validation && validation.validRoutes.length === 0 && (
              <p className="text-xs text-destructive mt-2 text-center">
                No valid routes found. Please fix validation errors first.
              </p>
            )}
            {validation && validation.validRoutes.length > 0 && validation.errors.length > 0 && (
              <p className="text-xs text-yellow-600 mt-2 text-center">
                {validation.validRoutes.length} valid route(s) will be generated. Some routes have errors.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Data Preview */}
      <div>
        <DataPreview headers={parsedData.headers} rows={parsedData.rows} />
      </div>
    </div>
  );
}
