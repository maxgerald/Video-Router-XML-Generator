'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { TableInfo } from '@/lib/parseXlsx';
import { Table, Database, Eye } from 'lucide-react';

interface TableSelectorProps {
  tables: TableInfo[];
  selectedTable: TableInfo | null;
  onTableSelect: (table: TableInfo) => void;
  onPreviewTable?: (table: TableInfo) => void;
  className?: string;
}

export function TableSelector({ 
  tables, 
  selectedTable, 
  onTableSelect, 
  onPreviewTable,
  className 
}: TableSelectorProps) {
  if (!tables || tables.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Table className="h-5 w-5" />
            <span>Detected Tables</span>
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            We found {tables.length} table{tables.length !== 1 ? 's' : ''} in this worksheet. 
            Select a table to work with its data.
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tables.map((table, index) => (
              <div
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedTable?.name === table.name
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
                onClick={() => onTableSelect(table)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Database className="h-4 w-4" />
                    <span className="font-medium text-sm truncate">{table.name}</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-2">
                  <Badge variant="outline" className="text-xs">
                    {table.range}
                  </Badge>
                  {(table as any).portType && (
                    <Badge 
                      variant={(table as any).portType === 'input' ? 'default' : 'secondary'} 
                      className="text-xs"
                    >
                      {(table as any).portCount} {(table as any).portType}s
                    </Badge>
                  )}
                  {(table as any).matchesStandardSize && (
                    <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">
                      ✓ Router
                    </Badge>
                  )}
                </div>
                
                {(table as any).deviceName && (
                  <div className="text-xs font-medium text-primary mb-1">
                    {(table as any).deviceName}
                  </div>
                )}
                
                {table.hasHeaders && (
                  <div className="text-xs text-muted-foreground mb-2">
                    {table.headers.slice(0, 2).join(', ')}
                    {table.headers.length > 2 && '...'}
                  </div>
                )}
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onPreviewTable) {
                        onPreviewTable(table);
                      }
                    }}
                    className="flex-1"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Preview
                  </Button>
                  <Button
                    variant={selectedTable?.name === table.name ? "default" : "outline"}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTableSelect(table);
                    }}
                    className="flex-1"
                  >
                    {selectedTable?.name === table.name ? 'Selected' : 'Select'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          
          {selectedTable && (
            <div className="mt-4 p-3 bg-muted/30 rounded-lg">
              <div className="text-sm font-medium mb-2">Selected Table: {selectedTable.name}</div>
              <div className="text-xs text-muted-foreground">
                Range: {selectedTable.range} | 
                Headers: {selectedTable.hasHeaders ? 'Yes' : 'No'} | 
                Size: {selectedTable.endRow - selectedTable.startRow + 1} × {selectedTable.endCol - selectedTable.startCol + 1}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
