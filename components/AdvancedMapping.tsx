'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { SheetSelector } from './SheetSelector';
import { TableSelector } from './TableSelector';
import { RangeSelector, RangeMapping } from './RangeSelector';
import { DataPreview } from './DataPreview';
import { SheetInfo, parseXlsxRange } from '@/lib/parseXlsx';
import { detectRanges, DetectedRange } from '@/lib/rangeDetection';
import { Settings, Eye, ArrowRight, RotateCcw, Layers, ArrowLeft, RotateCcw as StartOver } from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';

interface AdvancedMappingProps {
  fileBuffer: ArrayBuffer;
  onMappingComplete: (mappings: RangeMapping[], selectedSheet?: string) => void;
  onGoBack?: () => void;
  onStartOver?: () => void;
  fileName?: string;
  className?: string;
}

export function AdvancedMapping({ fileBuffer, onMappingComplete, onGoBack, onStartOver, fileName, className }: AdvancedMappingProps) {
  const [sheets, setSheets] = useState<SheetInfo[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string | null>(null);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [ranges, setRanges] = useState<RangeMapping[]>([]);
  const [previewData, setPreviewData] = useState<{ headers: string[]; rows: Array<Record<string, string>> } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [multiDeviceMode, setMultiDeviceMode] = useState(false);
  const [detectedRanges, setDetectedRanges] = useState<DetectedRange[]>([]);
  const [showDetectedRanges, setShowDetectedRanges] = useState(false);
  const [globalOrientation, setGlobalOrientation] = useState<'rows' | 'columns'>('rows');

  // Load sheets when component mounts
  useEffect(() => {
    const loadSheets = async () => {
      try {
        const { getXlsxSheets } = await import('@/lib/parseXlsx');
        const sheetData = await getXlsxSheets(fileBuffer);
        setSheets(sheetData);
        if (sheetData.length > 0) {
          setSelectedSheet(sheetData[0].name);
        }
      } catch (err) {
        setError(`Failed to load Excel sheets: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };
    
    loadSheets();
  }, [fileBuffer]);

  // Update preview when ranges change
  useEffect(() => {
    if (ranges.length > 0 && selectedSheet) {
      updatePreview();
    }
  }, [ranges, selectedSheet]);

  // Auto-load preview when sheet is selected (even without ranges)
  useEffect(() => {
    if (selectedSheet && ranges.length === 0) {
      // Load a default preview of the entire sheet
      loadSheetPreview();
    }
  }, [selectedSheet]);

  const loadSheetPreview = async () => {
    if (!selectedSheet) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // Load a default preview of the entire sheet (first 100 rows, first 20 columns)
      const result = await parseXlsxRange(fileBuffer, selectedSheet, 'A1:T100', globalOrientation);
      
      if (result.headers && result.rows) {
        setPreviewData({
          headers: result.headers,
          rows: result.rows
        });
        
        // Detect potential ranges automatically
        const detected = detectRanges(result.headers, result.rows, selectedSheet);
        setDetectedRanges(detected);
        
        // Show detected ranges if any were found
        if (detected.length > 0) {
          setShowDetectedRanges(true);
        }
      }
    } catch (err) {
      setError(`Failed to load sheet preview: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loadTablePreview = async (table: any) => {
    if (!selectedSheet || !table) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // Load data from the specific table range
      const result = await parseXlsxRange(fileBuffer, selectedSheet, table.range, globalOrientation);
      
      if (result.headers && result.rows) {
        setPreviewData({
          headers: result.headers,
          rows: result.rows
        });
        
        // Detect potential ranges automatically within the table
        const detected = detectRanges(result.headers, result.rows, selectedSheet);
        setDetectedRanges(detected);
        
        // Show detected ranges if any were found
        if (detected.length > 0) {
          setShowDetectedRanges(true);
        }
      }
    } catch (err) {
      setError(`Failed to load table preview: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreview = async () => {
    if (ranges.length === 0 || !selectedSheet) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // For now, preview the first range
      const firstRange = ranges[0];
      const rangeData = await parseXlsxRange(
        fileBuffer,
        selectedSheet,
        firstRange.range,
        firstRange.orientation
      );
      
      setPreviewData({
        headers: rangeData.headers,
        rows: rangeData.rows
      });
    } catch (err) {
      setError(`Failed to preview range: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const applyDetectedRange = (detectedRange: DetectedRange) => {
    console.log('applyDetectedRange called with:', detectedRange);
    
    const newRange: RangeMapping = {
      id: Date.now().toString(),
      range: detectedRange.range,
      orientation: globalOrientation, // Use the global orientation setting
      inputColumn: detectedRange.inputColumn,
      outputColumn: detectedRange.outputColumn,
      labelColumn: detectedRange.labelColumn
    };
    
    console.log('Creating new range:', newRange);
    
    setRanges(prev => {
      const updated = [...prev, newRange];
      console.log('Updated ranges:', updated);
      return updated;
    });
    // Don't hide the detected ranges, allow multiple selections
  };

  const handleContinue = () => {
    console.log('handleContinue called with ranges:', ranges);
    
    if (ranges.length === 0) {
      setError('Please configure at least one range before continuing');
      return;
    }
    
    // For auto-detected ranges, we'll let the user configure columns on the review page
    // Just check that we have at least one range with a valid range string
    const validRanges = ranges.filter(range => 
      range.range && range.range.trim() !== ''
    );
    
    console.log('Valid ranges:', validRanges);
    
    if (validRanges.length === 0) {
      setError('Please configure at least one valid range before continuing');
      return;
    }
    
    console.log('Calling onMappingComplete with:', ranges, 'selectedSheet:', selectedSheet);
    onMappingComplete(ranges, selectedSheet ?? undefined);
  };

  const resetMapping = () => {
    setRanges([]);
    setPreviewData(null);
    setError(null);
  };

  return (
    <div className={className}>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {onGoBack && (
                <Button onClick={onGoBack} variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              )}
              {onStartOver && (
                <Button onClick={onStartOver} variant="outline" size="sm">
                  <StartOver className="h-4 w-4 mr-2" />
                  Start Over
                </Button>
              )}
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold">Advanced Data Mapping</h1>
              <p className="text-muted-foreground">
                Configure multiple ranges and devices from your Excel file
              </p>
            </div>
            <div className="w-24"></div> {/* Spacer for centering */}
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
              1
            </div>
            <span className="text-sm font-medium">Select Sheet</span>
          </div>
          <div className="w-8 h-px bg-border"></div>
          <div className="flex items-center space-x-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ranges.length > 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              2
            </div>
            <span className="text-sm font-medium">Configure Ranges</span>
          </div>
          <div className="w-8 h-px bg-border"></div>
          <div className="flex items-center space-x-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ranges.length > 0 && ranges.every(r => r.inputColumn && r.outputColumn) 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            }`}>
              3
            </div>
            <span className="text-sm font-medium">Review & Continue</span>
          </div>
        </div>

        {/* Configuration Options */}
        <Card>
          <CardContent className="p-4 space-y-4">
            {/* Data Orientation Toggle */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Settings className="h-4 w-4" />
                <Label className="text-sm font-medium">Data Orientation</Label>
              </div>
              <div className="flex items-center space-x-6 bg-muted/30 p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="orientation-rows"
                    name="orientation"
                    value="rows"
                    checked={globalOrientation === 'rows'}
                    onChange={() => {
                      setGlobalOrientation('rows');
                      // Reload preview with new orientation
                      if (selectedSheet) {
                        loadSheetPreview();
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="orientation-rows" className="text-sm cursor-pointer">
                    <div className="font-medium">Rows</div>
                    <div className="text-xs text-muted-foreground">Headers in first row (typical Excel layout)</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="orientation-columns"
                    name="orientation"
                    value="columns"
                    checked={globalOrientation === 'columns'}
                    onChange={() => {
                      setGlobalOrientation('columns');
                      // Reload preview with new orientation
                      if (selectedSheet) {
                        loadSheetPreview();
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="orientation-columns" className="text-sm cursor-pointer">
                    <div className="font-medium">Columns</div>
                    <div className="text-xs text-muted-foreground">Headers in first column (transposed layout)</div>
                  </Label>
                </div>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                Choose how your data is organized. Switch this if your data appears transposed.
              </div>
            </div>

            {/* Multi-Device Mode Toggle */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Layers className="h-4 w-4" />
                <Label className="text-sm font-medium">Device Configuration</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="multi-device-advanced"
                  checked={multiDeviceMode}
                  onCheckedChange={(checked) => setMultiDeviceMode(checked === true)}
                />
                <Label htmlFor="multi-device-advanced" className="text-sm">
                  Multiple device mode (for complex routing setups with multiple Videohub devices)
                </Label>
              </div>
              {multiDeviceMode && (
                <div className="mt-2 text-xs text-muted-foreground">
                  When enabled, you can configure different ranges for different Videohub devices
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="border-destructive bg-destructive/10">
            <CardContent className="p-4">
              <div className="text-destructive text-sm">{error}</div>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <div className="space-y-6">
          {/* Sheet Selection */}
          <SheetSelector
            sheets={sheets}
            selectedSheet={selectedSheet}
            onSheetSelect={(sheetName) => {
              setSelectedSheet(sheetName);
              setSelectedTable(null); // Reset table selection when sheet changes
            }}
          />

          {/* Table Selection */}
          {selectedSheet && sheets.find(s => s.name === selectedSheet)?.tables && (
            <TableSelector
              tables={sheets.find(s => s.name === selectedSheet)?.tables || []}
              selectedTable={selectedTable}
              onTableSelect={(table) => {
                setSelectedTable(table);
                // Auto-load preview for the selected table
                loadTablePreview(table);
              }}
              onPreviewTable={(table) => {
                loadTablePreview(table);
              }}
            />
          )}
          
          {/* Range Configuration */}
          {selectedSheet && (
            <RangeSelector
              sheet={sheets.find(s => s.name === selectedSheet) || null}
              ranges={ranges}
              onRangesChange={setRanges}
            />
          )}

          {/* Detected Ranges */}
          {showDetectedRanges && detectedRanges.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Eye className="h-5 w-5" />
                  <span>Auto-Detected Ranges</span>
                </CardTitle>
                <div className="text-sm text-muted-foreground">
                  We&apos;ve automatically identified potential routing data in your sheet. Click to apply any of these suggestions.
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {detectedRanges.map((detected, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-muted/30">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {detected.range}
                        </Badge>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => applyDetectedRange(detected)}
                      >
                        Apply Range
                      </Button>
                    </div>
                    
                    <div className="text-sm text-muted-foreground mb-2">
                      {detected.reasoning}
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {detected.inputColumn && (
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span>Input: {detected.inputColumn}</span>
                        </div>
                      )}
                      {detected.outputColumn && (
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          <span>Output: {detected.outputColumn}</span>
                        </div>
                      )}
                      {detected.labelColumn && (
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                          <span>Label: {detected.labelColumn}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDetectedRanges(false)}
                  >
                    Hide Suggestions
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Data Preview */}
          <div className="space-y-6">
            {previewData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Eye className="h-5 w-5" />
                    <span>Data Preview</span>
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">
                    {ranges.length > 0 
                      ? `Preview of ${selectedSheet} (${ranges.length} range${ranges.length !== 1 ? 's' : ''} configured)`
                      : `Preview of ${selectedSheet} (no ranges configured yet)`
                    }
                  </div>
                </CardHeader>
                <CardContent>
                  <DataPreview
                    headers={previewData.headers}
                    rows={previewData.rows}
                    maxRows={50}
                    showCellIdentifiers={true}
                    onRangeSelect={(startCell, endCell) => {
                      // Handle range selection from preview - update the range form
                      const rangeString = startCell === endCell ? startCell : `${startCell}:${endCell}`;
                      // We need to pass this to the RangeSelector component
                      // For now, we'll store it in a way that RangeSelector can access it
                      sessionStorage.setItem('selectedRange', rangeString);
                      // Trigger a re-render or update the range form
                      window.dispatchEvent(new CustomEvent('rangeSelected', { 
                        detail: { range: rangeString } 
                      }));
                    }}
                  />
                </CardContent>
              </Card>
            )}

            {/* Summary */}
            {ranges.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Mapping Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    {ranges.length} range{ranges.length !== 1 ? 's' : ''} configured
                  </div>
                  
                  {ranges.map((range, index) => (
                    <div key={range.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-sm">{range.deviceName || range.sheetName || range.range}</h4>
                        <Badge variant="outline" className="text-xs">
                          {range.range}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Input:</span>
                          <div className="font-medium">
                            {range.inputColumn || 'Not set'}
                          </div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Output:</span>
                          <div className="font-medium">
                            {range.outputColumn || 'Not set'}
                          </div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Label:</span>
                          <div className="font-medium">
                            {range.labelColumn || 'Not set'}
                          </div>
                        </div>
                      </div>
                      
                      {range.deviceName && (
                        <div className="mt-2">
                          <Badge variant="secondary" className="text-xs">
                            Device: {range.deviceName}
                          </Badge>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-6 border-t">
          <Button variant="outline" onClick={resetMapping}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          
          <Button 
            onClick={handleContinue}
            disabled={ranges.length === 0 || ranges.some(r => !r.inputColumn || !r.outputColumn)}
            size="lg"
          >
            Continue to Review
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
