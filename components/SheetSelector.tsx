'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { SheetInfo } from '@/lib/parseXlsx';
import { FileSpreadsheet, Check } from 'lucide-react';

interface SheetSelectorProps {
  sheets: SheetInfo[];
  selectedSheet: string | null;
  onSheetSelect: (sheetName: string) => void;
  className?: string;
}

export function SheetSelector({ sheets, selectedSheet, onSheetSelect, className }: SheetSelectorProps) {
  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileSpreadsheet className="h-5 w-5" />
            <span>Select Worksheet</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
            {sheets.map((sheet) => (
              <div
                key={sheet.index}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedSheet === sheet.name
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
                onClick={() => onSheetSelect(sheet.name)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <FileSpreadsheet className="h-3 w-3" />
                    <span className="font-medium text-xs truncate">{sheet.name}</span>
                  </div>
                  {selectedSheet === sheet.name && (
                    <Check className="h-3 w-3 text-primary" />
                  )}
                </div>
                
                <div className="text-xs text-muted-foreground mb-2">
                  {sheet.hasData ? `${sheet.rowCount}×${sheet.columnCount}` : 'No data'}
                </div>
                
                <Button
                  variant={selectedSheet === sheet.name ? "default" : "outline"}
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSheetSelect(sheet.name);
                  }}
                  className="w-full text-xs"
                >
                  {selectedSheet === sheet.name ? 'Selected' : 'Select'}
                </Button>
              </div>
            ))}
          </div>
          
          {selectedSheet && (
            <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="text-sm text-primary font-medium">
                Selected: {selectedSheet}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Now you can select ranges and configure mapping for this worksheet.
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}