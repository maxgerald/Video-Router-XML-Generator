'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Badge } from './ui/badge';
import { SheetInfo } from '@/lib/parseXlsx';
import { getSuggestedRanges as detectRanges } from '@/lib/rangeDetection';
import { Target, Plus, Trash2, RotateCcw } from 'lucide-react';

export interface RangeMapping {
  id: string;
  range: string;
  orientation: 'rows' | 'columns';
  sheetName?: string;
  deviceName?: string;
  inputColumn?: string;
  outputColumn?: string;
  labelColumn?: string;
}

interface RangeSelectorProps {
  sheet: SheetInfo | null;
  ranges: RangeMapping[];
  onRangesChange: (ranges: RangeMapping[]) => void;
  className?: string;
}

export function RangeSelector({ sheet, ranges, onRangesChange, className }: RangeSelectorProps) {
  const [newRange, setNewRange] = useState<Partial<RangeMapping>>({
    range: '',
    orientation: 'rows',
    deviceName: ''
  });

  // Listen for range selection from data preview
  useEffect(() => {
    const handleRangeSelected = (event: CustomEvent) => {
      const { range } = event.detail;
      setNewRange(prev => ({ ...prev, range }));
    };

    window.addEventListener('rangeSelected', handleRangeSelected as EventListener);
    
    return () => {
      window.removeEventListener('rangeSelected', handleRangeSelected as EventListener);
    };
  }, []);

  const addRange = () => {
    if (!newRange.range) return;
    
    const range: RangeMapping = {
      id: Date.now().toString(),
      range: newRange.range,
      orientation: newRange.orientation || 'rows',
      deviceName: newRange.deviceName || undefined,
      inputColumn: undefined,
      outputColumn: undefined,
      labelColumn: undefined
    };
    
    onRangesChange([...ranges, range]);
    setNewRange({ range: '', orientation: 'rows', deviceName: '' });
  };

  const removeRange = (id: string) => {
    onRangesChange(ranges.filter(r => r.id !== id));
  };

  const updateRange = (id: string, updates: Partial<RangeMapping>) => {
    onRangesChange(ranges.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const validateRange = (range: string): boolean => {
    const rangeRegex = /^[A-Z]+\d+:[A-Z]+\d+$/;
    return rangeRegex.test(range);
  };

  const getSuggestedRanges = (): string[] => {
    if (!sheet || !sheet.preview || sheet.preview.length === 0) {
      return ['A1:Z100', 'A1:F50', 'A1:J20']; // Return default suggestions
    }
    
    // Convert sheet preview to the format expected by range detection
    const headers = sheet.preview[0] || [];
    if (headers.length === 0) {
      return ['A1:Z100', 'A1:F50', 'A1:J20']; // Return default suggestions
    }
    
    const rows = sheet.preview.slice(1).map(row => {
      const rowObj: Record<string, string> = {};
      headers.forEach((header, index) => {
        rowObj[header || `Column_${index + 1}`] = row[index] || '';
      });
      return rowObj;
    });
    
    // Use intelligent range detection with table information
    const tables = sheet.tables?.map(table => ({
      range: table.range,
      headers: table.headers
    }));
    const suggestions = detectRanges(headers, rows, sheet.name, tables);
    
    // Add some default suggestions if none found
    if (suggestions.length === 0) {
      suggestions.push('A1:Z100', 'A1:F50', 'A1:J20');
    }
    
    return suggestions.slice(0, 5); // Limit to 5 suggestions
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Data Ranges</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add New Range */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
            <h3 className="font-medium text-sm">Add New Range</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="range">Excel Range</Label>
                <Input
                  id="range"
                  placeholder="e.g., A125:F166"
                  value={newRange.range || ''}
                  onChange={(e) => setNewRange({ ...newRange, range: e.target.value.toUpperCase() })}
                  className={newRange.range && !validateRange(newRange.range) ? 'border-red-500' : ''}
                />
                {newRange.range && !validateRange(newRange.range) && (
                  <p className="text-xs text-red-500 mt-1">Invalid range format. Use format like A1:F10</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="device-name">Device Name (Optional)</Label>
                <Input
                  id="device-name"
                  placeholder="e.g., 40x40 Videohub"
                  value={newRange.deviceName || ''}
                  onChange={(e) => setNewRange({ ...newRange, deviceName: e.target.value })}
                />
              </div>
            </div>
            
            <div>
              <Label>Data Orientation</Label>
              <RadioGroup
                value={newRange.orientation || 'rows'}
                onValueChange={(value: 'rows' | 'columns') => 
                  setNewRange({ ...newRange, orientation: value })
                }
                className="flex space-x-6 mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="rows" id="rows" />
                  <Label htmlFor="rows">Rows (Headers in first row)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="columns" id="columns" />
                  <Label htmlFor="columns">Columns (Headers in first column)</Label>
                </div>
              </RadioGroup>
            </div>
            
            {/* Range Suggestions */}
            {getSuggestedRanges().length > 0 && (
              <div>
                <Label className="text-xs text-muted-foreground">Suggested Ranges:</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {getSuggestedRanges().map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setNewRange({ ...newRange, range: suggestion })}
                      className="text-xs"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            <Button 
              onClick={addRange}
              disabled={!newRange.range || !validateRange(newRange.range)}
              size="sm"
              className="w-full"
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Range
            </Button>
          </div>
          
          {/* Existing Ranges */}
          {ranges.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium text-sm">Configured Ranges</h3>
              {ranges.map((range) => (
                <div key={range.id} className="p-3 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {range.range}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {range.orientation}
                      </Badge>
                      {range.deviceName && (
                        <Badge variant="outline" className="text-xs">
                          {range.deviceName}
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeRange(range.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs">Input Column</Label>
                      <Input
                        placeholder="Column name"
                        value={range.inputColumn || ''}
                        onChange={(e) => updateRange(range.id, { inputColumn: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Output Column</Label>
                      <Input
                        placeholder="Column name"
                        value={range.outputColumn || ''}
                        onChange={(e) => updateRange(range.id, { outputColumn: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Label Column (Optional)</Label>
                      <Input
                        placeholder="Column name"
                        value={range.labelColumn || ''}
                        onChange={(e) => updateRange(range.id, { labelColumn: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {ranges.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No ranges configured yet</p>
              <p className="text-xs">Add ranges to specify which parts of the Excel file to process</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
