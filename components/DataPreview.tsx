'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Eye, Filter, MapPin } from 'lucide-react';
import { MappingOptions } from './MappingOptions';

interface DataPreviewProps {
  headers: string[];
  rows: Array<Record<string, string>>;
  maxRows?: number;
  // New props for live updates
  mapping?: {
    input: string;
    output: string;
    label?: string;
  };
  mappingOptions?: MappingOptions;
  // New props for range selection
  onRangeSelect?: (startCell: string, endCell: string) => void;
  showCellIdentifiers?: boolean;
}

// Memoized component to prevent unnecessary re-renders
export const DataPreview = React.memo(function DataPreview({ 
  headers, 
  rows, 
  maxRows = 100, // Increased default to show more data
  mapping, 
  mappingOptions,
  onRangeSelect,
  showCellIdentifiers = false
}: DataPreviewProps) {
  
  // Apply filtering based on mapping options
  const filteredData = useMemo(() => {
    let filteredRows = [...rows];
    let filteredHeaders = [...headers];
    
    // Apply variable row filtering if enabled
    if (mappingOptions?.ignoreVariableRows && mappingOptions.variableRowCount > 0) {
      // When ignoring rows, we need to treat the first remaining row as the header
      if (filteredRows.length > mappingOptions.variableRowCount) {
        // Use the first remaining row as headers
        const newHeaderRow = filteredRows[mappingOptions.variableRowCount];
        if (newHeaderRow && typeof newHeaderRow === 'object') {
          filteredHeaders = Object.values(newHeaderRow).map(val => String(val || ''));
        }
        // Remove the header row from data rows
        filteredRows = filteredRows.slice(mappingOptions.variableRowCount + 1);
      }
    }
    
    // Apply specific range filtering if enabled
    if (mappingOptions?.specificRange && mappingOptions.rangeStart && mappingOptions.rangeEnd) {
      // This is a simplified range filter - in a real implementation,
      // you'd parse Excel-style ranges like "A1:Z100"
      const startRow = parseInt(mappingOptions.rangeStart.match(/\d+/)?.[0] || '0') - 1;
      const endRow = parseInt(mappingOptions.rangeEnd.match(/\d+/)?.[0] || '0') - 1;
      
      if (startRow >= 0 && endRow >= startRow) {
        filteredRows = filteredRows.slice(startRow, endRow + 1);
      }
    }
    
    return {
      headers: filteredHeaders,
      rows: filteredRows
    };
  }, [headers, rows, mappingOptions]);

  // Show all rows with scrolling instead of limiting
  const displayRows = filteredData.rows;
  const hasMoreRows = false; // Always show all data now

  // Convert column index to Excel column letter (A, B, C, etc.)
  const getColumnLetter = (index: number): string => {
    let result = '';
    while (index >= 0) {
      result = String.fromCharCode(65 + (index % 26)) + result;
      index = Math.floor(index / 26) - 1;
    }
    return result;
  };

  // State for range selection
  const [selectedStartCell, setSelectedStartCell] = useState<{row: number, col: number} | null>(null);
  const [selectedEndCell, setSelectedEndCell] = useState<{row: number, col: number} | null>(null);

  // Handle cell click for range selection
  const handleCellClick = (rowIndex: number, colIndex: number) => {
    if (onRangeSelect && showCellIdentifiers) {
      if (!selectedStartCell) {
        // First click - set start cell
        setSelectedStartCell({ row: rowIndex, col: colIndex });
        setSelectedEndCell(null);
      } else if (!selectedEndCell) {
        // Second click - set end cell and complete selection
        setSelectedEndCell({ row: rowIndex, col: colIndex });
        const startCell = `${getColumnLetter(selectedStartCell.col)}${selectedStartCell.row + 1}`;
        const endCell = `${getColumnLetter(colIndex)}${rowIndex + 1}`;
        onRangeSelect(startCell, endCell);
        // Reset selection
        setSelectedStartCell(null);
        setSelectedEndCell(null);
      } else {
        // Third click - start new selection
        setSelectedStartCell({ row: rowIndex, col: colIndex });
        setSelectedEndCell(null);
      }
    }
  };

  // Get column styling based on mapping
  const getColumnStyle = (header: string) => {
    if (!mapping) return {};
    
    if (header === mapping.input) {
      return { backgroundColor: '#dcfce7', borderLeft: '3px solid #16a34a' }; // Green
    }
    if (header === mapping.output) {
      return { backgroundColor: '#dbeafe', borderLeft: '3px solid #2563eb' }; // Blue
    }
    if (header === mapping.label) {
      return { backgroundColor: '#fef3c7', borderLeft: '3px solid #d97706' }; // Orange
    }
    return {};
  };

  // Get row styling for ignored rows
  const getRowStyle = (rowIndex: number) => {
    // Note: This function is now less relevant since we're actually filtering out ignored rows
    // But we can still use it for visual indicators if needed
    return {};
  };

  // Get cell styling for range selection
  const getCellStyle = (rowIndex: number, colIndex: number) => {
    if (!showCellIdentifiers || !selectedStartCell) return {};
    
    const isStartCell = selectedStartCell.row === rowIndex && selectedStartCell.col === colIndex;
    const isEndCell = selectedEndCell && selectedEndCell.row === rowIndex && selectedEndCell.col === colIndex;
    
    if (isStartCell || isEndCell) {
      return { 
        backgroundColor: '#3b82f6', 
        color: 'white',
        fontWeight: 'bold'
      };
    }
    
    return {};
  };

  if (!filteredData.headers.length || !filteredData.rows.length) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <Eye className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No data to preview</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Eye className="h-5 w-5" />
          <span>Data Preview</span>
          {mappingOptions && (
            <Badge variant="secondary" className="ml-2">
              <Filter className="h-3 w-3 mr-1" />
              Filtered
            </Badge>
          )}
        </CardTitle>
        <div className="text-sm text-muted-foreground space-y-1">
          <div>
            Showing all {displayRows.length} rows
            {filteredData.rows.length !== rows.length && (
              <span className="text-blue-600 ml-2">
                (filtered from {rows.length} total rows)
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <span>Columns: {filteredData.headers.length}</span>
            <span>Total Rows: {filteredData.rows.length}</span>
            {filteredData.headers.length > 0 && (
              <span>Sample Headers: {filteredData.headers.slice(0, 3).join(', ')}{filteredData.headers.length > 3 ? '...' : ''}</span>
            )}
          </div>
          
          {/* Mapping Legend */}
          {mapping && (
            <div className="flex flex-wrap gap-3 mt-3">
              {mapping.input && (
                <div className="flex items-center space-x-1 text-xs">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: '#16a34a' }}></div>
                  <span>Input: {mapping.input}</span>
                </div>
              )}
              {mapping.output && (
                <div className="flex items-center space-x-1 text-xs">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: '#2563eb' }}></div>
                  <span>Output: {mapping.output}</span>
                </div>
              )}
              {mapping.label && (
                <div className="flex items-center space-x-1 text-xs">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: '#d97706' }}></div>
                  <span>Label: {mapping.label}</span>
                </div>
              )}
            </div>
          )}
          {showCellIdentifiers && onRangeSelect && (
            <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
              <strong>Range Selection:</strong> Click on a cell to start selection, then click another cell to complete the range. 
              The selected range will be automatically filled in the Excel Range field above.
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto max-h-96">
          <Table>
            <TableHeader>
              <TableRow className="h-8">
                {/* Row number header */}
                {showCellIdentifiers && (
                  <TableHead className="w-12 py-1 px-1 text-xs font-medium bg-muted/50 text-center">
                    #
                  </TableHead>
                )}
                {filteredData.headers.map((header, index) => (
                  <TableHead 
                    key={index} 
                    className="whitespace-nowrap relative py-1 px-2 text-xs font-medium"
                    style={getColumnStyle(header)}
                  >
                    <div className="flex flex-col">
                      <div>{header}</div>
                      {showCellIdentifiers && (
                        <div className="text-xs text-muted-foreground font-normal">
                          {getColumnLetter(index)}
                        </div>
                      )}
                    </div>
                    {mapping && (
                      <div className="absolute -top-1 -right-1">
                        {header === mapping.input && (
                          <Badge variant="secondary" className="text-xs px-1 py-0 h-4">
                            <MapPin className="h-2 w-2 mr-1" />
                            IN
                          </Badge>
                        )}
                        {header === mapping.output && (
                          <Badge variant="secondary" className="text-xs px-1 py-0 h-4">
                            <MapPin className="h-2 w-2 mr-1" />
                            OUT
                          </Badge>
                        )}
                        {header === mapping.label && (
                          <Badge variant="secondary" className="text-xs px-1 py-0 h-4">
                            <MapPin className="h-2 w-2 mr-1" />
                            LABEL
                          </Badge>
                        )}
                      </div>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayRows.map((row, rowIndex) => (
                <TableRow key={rowIndex} className="h-6" style={getRowStyle(rowIndex)}>
                  {/* Row number */}
                  {showCellIdentifiers && (
                    <TableCell className="w-12 py-1 px-1 text-xs text-center bg-muted/30 font-mono">
                      {rowIndex + 1}
                    </TableCell>
                  )}
                  {filteredData.headers.map((header, colIndex) => (
                    <TableCell 
                      key={colIndex} 
                      className={`whitespace-nowrap py-1 px-2 text-xs ${
                        showCellIdentifiers && onRangeSelect ? 'cursor-pointer hover:bg-muted/50' : ''
                      }`}
                      style={{
                        ...getColumnStyle(header),
                        ...getCellStyle(rowIndex, colIndex)
                      }}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                      title={showCellIdentifiers ? `${getColumnLetter(colIndex)}${rowIndex + 1}` : undefined}
                    >
                      {row[header] || ''}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for React.memo
  // Only re-render if these props actually change
  return (
    prevProps.headers === nextProps.headers &&
    prevProps.rows === nextProps.rows &&
    prevProps.mapping?.input === nextProps.mapping?.input &&
    prevProps.mapping?.output === nextProps.mapping?.output &&
    prevProps.mapping?.label === nextProps.mapping?.label &&
    JSON.stringify(prevProps.mappingOptions) === JSON.stringify(nextProps.mappingOptions)
  );
});
