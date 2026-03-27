'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { DataPreview } from './DataPreview';
import { Settings, CheckCircle, AlertCircle } from 'lucide-react';
import { suggestColumnMapping } from '@/lib/parseCsv';

interface ColumnMapperProps {
  headers: string[];
  rows: Array<Record<string, string>>;
  onMappingComplete: (mapping: {
    input: string;
    output: string;
    label?: string;
  }) => void;
  mappingOptions?: any; // Add mapping options prop
}

export function ColumnMapper({ headers, rows, onMappingComplete, mappingOptions }: ColumnMapperProps) {
  const [mapping, setMapping] = useState<{
    input: string;
    output: string;
    label?: string;
  }>({
    input: '',
    output: '',
    label: ''
  });

  const [validation, setValidation] = useState<{
    isValid: boolean;
    errors: string[];
  }>({
    isValid: false,
    errors: []
  });

  // Get filtered headers based on mapping options (memoized to prevent infinite loops)
  const availableHeaders = useMemo(() => {
    if (!mappingOptions) return headers;
    
    let filteredHeaders = [...headers];
    
    // If specific range is enabled, we might want to filter columns too
    // For now, we'll keep all headers but this could be enhanced
    // to filter based on Excel column ranges like A:Z
    
    return filteredHeaders;
  }, [headers, mappingOptions]);

  // Memoize column suggestions to avoid recalculating
  const columnSuggestions = useMemo(() => {
    return suggestColumnMapping(availableHeaders);
  }, [availableHeaders]);

  // Auto-suggest column mapping on mount and when headers change
  useEffect(() => {
    // Only update if suggestions are available and mapping is empty
    if (columnSuggestions.input && !mapping.input) {
      setMapping(prev => ({
        input: columnSuggestions.input || prev.input,
        output: columnSuggestions.output || prev.output,
        label: columnSuggestions.label || prev.label
      }));
    }
  }, [columnSuggestions, mapping.input]);

  // Validate mapping whenever it changes
  useEffect(() => {
    const errors: string[] = [];
    
    if (!mapping.input) {
      errors.push('Input column is required');
    }
    
    if (!mapping.output) {
      errors.push('Output column is required');
    }
    
    if (mapping.input && mapping.output && mapping.input === mapping.output) {
      errors.push('Input and Output columns must be different');
    }

    setValidation({
      isValid: errors.length === 0,
      errors
    });
  }, [mapping]);

  const handleMappingChange = (field: 'input' | 'output' | 'label', value: string) => {
    setMapping(prev => ({
      ...prev,
      [field]: value === 'none' ? '' : value
    }));
  };

  const handleContinue = () => {
    if (validation.isValid) {
      onMappingComplete({
        input: mapping.input,
        output: mapping.output,
        label: mapping.label || undefined
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Map Columns</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Select which columns contain the input ports, output ports, and optional labels for your routing table.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Input Ports <span className="text-destructive">*</span>
              </label>
              <Select value={mapping.input} onValueChange={(value) => handleMappingChange('input', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select input column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {availableHeaders.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Output Ports <span className="text-destructive">*</span>
              </label>
              <Select value={mapping.output} onValueChange={(value) => handleMappingChange('output', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select output column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {availableHeaders.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Labels (Optional)</label>
              <Select value={mapping.label} onValueChange={(value) => handleMappingChange('label', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select label column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {availableHeaders.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {validation.errors.length > 0 && (
            <div className="flex items-start space-x-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-destructive">Please fix the following issues:</p>
                <ul className="text-sm text-destructive space-y-1">
                  {validation.errors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {validation.isValid && (
            <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-md">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <p className="text-sm text-green-800">Column mapping is valid and ready to continue.</p>
            </div>
          )}

          <div className="flex justify-end">
            <Button 
              onClick={handleContinue} 
              disabled={!validation.isValid}
              className="min-w-[120px]"
            >
              Continue to Review
            </Button>
          </div>
        </CardContent>
      </Card>

      <DataPreview 
        headers={headers} 
        rows={rows} 
        mapping={mapping}
        mappingOptions={mappingOptions}
      />
    </div>
  );
}
