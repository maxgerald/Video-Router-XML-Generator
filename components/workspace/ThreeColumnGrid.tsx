'use client';

import React, { type MutableRefObject, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Info, RotateCcw } from 'lucide-react';
import { isDefaultGridLabel } from '@/lib/gridDefaultLabels';

export type GridColumn = 'input' | 'output' | 'signal';

export interface GridUnmatchedRoute {
  signalRoute: string;
  outputLabel: string;
  originalRow: number;
  closestMatches: Array<{ label: string; similarity: number }>;
}

export interface ThreeColumnGridProps {
  displayInputLabels: string[];
  displayOutputLabels: string[];
  displaySignalRoutes: string[];
  rowCount: number;
  maxRows: number;
  isPasteHelpOpen: boolean;
  onTogglePasteHelp: () => void;
  onReset: () => void;
  unmatchedRoutes: GridUnmatchedRoute[];
  isSelecting: boolean;
  isCellSelected: (row: number, col: GridColumn) => boolean;
  onCellMouseDown: (row: number, col: GridColumn, e: React.MouseEvent) => void;
  onCellMouseEnter: (row: number, col: GridColumn) => void;
  onInputChange: (index: number, value: string, column: GridColumn) => void;
  onCellFocus: (index: number, column: GridColumn, e: React.FocusEvent<HTMLTextAreaElement>) => void;
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>, column: GridColumn, index: number) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>, column: GridColumn, index: number) => void;
  onAutocompleteKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>, index: number) => void;
  autocompleteRow: number | null;
  autocompleteSuggestions: string[];
  selectedSuggestionIndex: number;
  onSelectedSuggestionIndexChange: (index: number) => void;
  onApplyAutocompleteSuggestion: (rowIndex: number, suggestion: string) => void;
  setAutocompleteRow: (v: number | null) => void;
  setAutocompleteSuggestions: (v: string[]) => void;
  signalTextareaRefs: MutableRefObject<Map<number, HTMLTextAreaElement>>;
  autocompleteRef: RefObject<HTMLDivElement>;
}

export function ThreeColumnGrid({
  displayInputLabels,
  displayOutputLabels,
  displaySignalRoutes,
  rowCount,
  maxRows,
  isPasteHelpOpen,
  onTogglePasteHelp,
  onReset,
  unmatchedRoutes,
  isSelecting,
  isCellSelected,
  onCellMouseDown,
  onCellMouseEnter,
  onInputChange,
  onCellFocus,
  onPaste,
  onKeyDown,
  onAutocompleteKeyDown,
  autocompleteRow,
  autocompleteSuggestions,
  selectedSuggestionIndex,
  onSelectedSuggestionIndexChange,
  onApplyAutocompleteSuggestion,
  setAutocompleteRow,
  setAutocompleteSuggestions,
  signalTextareaRefs,
  autocompleteRef,
}: ThreeColumnGridProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <CardTitle className="mb-0">Input & Output Data</CardTitle>
            <CardDescription className="flex items-center space-x-1 mb-0">
              <Info className="h-3 w-3" />
              <span>Paste or type your data into the table. Fields will auto-expand to match your data (up to 496 rows).</span>
            </CardDescription>
          </div>
          <Button
            id="grid-reset"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0 text-sm font-normal text-primary"
            onClick={onTogglePasteHelp}
            aria-expanded={isPasteHelpOpen}
          >
            {isPasteHelpOpen ? 'Hide paste tips' : 'How to paste from Excel'}
          </Button>
          {isPasteHelpOpen && (
            <ul className="mt-2 text-sm text-muted-foreground list-disc list-inside space-y-1 max-w-2xl">
              <li>Select the cells in Excel (including your header row if you use one).</li>
              <li>Copy, then click the first cell in this table and paste — tabs become columns.</li>
              <li>If the first row is headers (Input Labels, Output Labels, Signal/Route), the app usually skips them.</li>
              <li>Need a file instead? Use Import above or download the CSV template from the empty-state card.</li>
            </ul>
          )}
        </div>
        <div className="border rounded-lg overflow-hidden">
          <div className="max-h-[600px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-background z-10">
                <TableRow className="border-b">
                  <TableHead
                    className="w-[33%] py-0.5 px-1 text-sm font-medium"
                    title="Names or numbers for each router input; used with Signal/Route to pick the source port."
                  >
                    Input Labels
                  </TableHead>
                  <TableHead
                    className="w-[33%] py-0.5 px-1 text-sm font-medium"
                    title="Names or numbers for each output; paired with the route to set the destination port."
                  >
                    Output Labels
                  </TableHead>
                  <TableHead
                    className="w-[34%] py-0.5 px-1 text-sm font-medium"
                    title="Optional routing text (e.g. 1 → 1). Matched to input labels to resolve the source; output column sets the destination."
                  >
                    Signal/Route
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayInputLabels.map((_, index) => {
                  const inputValue = displayInputLabels[index] || '';
                  const outputValue = displayOutputLabels[index] || '';
                  const signalValue = displaySignalRoutes[index] || '';
                  const isInputDefault = isDefaultGridLabel(inputValue, index, 'input');
                  const isOutputDefault = isDefaultGridLabel(outputValue, index, 'output');
                  const isInputSelected = isCellSelected(index, 'input');
                  const isOutputSelected = isCellSelected(index, 'output');
                  const isSignalSelected = isCellSelected(index, 'signal');
                  const isUnmatchedSignal = unmatchedRoutes.some((ur) => ur.originalRow === index + 1);

                  return (
                    <TableRow key={index} className="border-b">
                      <TableCell
                        className={`p-0 ${isInputSelected ? 'bg-blue-100 dark:bg-blue-900' : ''}`}
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            onCellMouseDown(index, 'input', e);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isSelecting) {
                            onCellMouseEnter(index, 'input');
                          }
                        }}
                      >
                        <textarea
                          value={inputValue}
                          onChange={(e) => {
                            onInputChange(index, e.target.value, 'input');
                            const textarea = e.target as HTMLTextAreaElement;
                            textarea.style.height = 'auto';
                            textarea.style.height = `${Math.min(textarea.scrollHeight, 64)}px`;
                          }}
                          onFocus={(e) => {
                            onCellFocus(index, 'input', e);
                            e.currentTarget.focus();
                          }}
                          onPaste={(e) => onPaste(e, 'input', index)}
                          onKeyDown={(e) => {
                            if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
                              e.currentTarget.focus();
                            }
                            onKeyDown(e, 'input', index);
                          }}
                          placeholder={`Input ${String(index + 1).padStart(2, '0')}`}
                          rows={1}
                          className={`w-full rounded border border-input bg-background px-1 py-0.5 text-sm resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${isInputDefault ? 'text-muted-foreground' : ''}`}
                          style={{ minHeight: '1.5rem', maxHeight: '4rem', overflowY: 'auto' }}
                        />
                      </TableCell>
                      <TableCell
                        className={`p-0 ${isOutputSelected ? 'bg-blue-100 dark:bg-blue-900' : ''}`}
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            onCellMouseDown(index, 'output', e);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isSelecting) {
                            onCellMouseEnter(index, 'output');
                          }
                        }}
                      >
                        <textarea
                          value={outputValue}
                          onChange={(e) => {
                            onInputChange(index, e.target.value, 'output');
                            const textarea = e.target as HTMLTextAreaElement;
                            textarea.style.height = 'auto';
                            textarea.style.height = `${Math.min(textarea.scrollHeight, 64)}px`;
                          }}
                          onFocus={(e) => onCellFocus(index, 'output', e)}
                          onPaste={(e) => onPaste(e, 'output', index)}
                          onKeyDown={(e) => onKeyDown(e, 'output', index)}
                          placeholder={`Output ${String(index + 1).padStart(2, '0')}`}
                          rows={1}
                          className={`w-full rounded border border-input bg-background px-1 py-0.5 text-sm resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${isOutputDefault ? 'text-muted-foreground' : ''}`}
                          style={{ minHeight: '1.5rem', maxHeight: '4rem', overflowY: 'auto' }}
                        />
                      </TableCell>
                      <TableCell
                        className={`p-0 ${isSignalSelected ? 'bg-blue-100 dark:bg-blue-900' : ''} ${isUnmatchedSignal ? 'bg-red-50 dark:bg-red-900/20' : ''}`}
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            onCellMouseDown(index, 'signal', e);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isSelecting) {
                            onCellMouseEnter(index, 'signal');
                          }
                        }}
                      >
                        <div className="relative">
                          <textarea
                            ref={(el) => {
                              if (el) {
                                signalTextareaRefs.current.set(index, el);
                              } else {
                                signalTextareaRefs.current.delete(index);
                              }
                            }}
                            value={signalValue}
                            onChange={(e) => {
                              onInputChange(index, e.target.value, 'signal');
                              const textarea = e.target as HTMLTextAreaElement;
                              textarea.style.height = 'auto';
                              textarea.style.height = `${Math.min(textarea.scrollHeight, 64)}px`;
                            }}
                            onFocus={() => {}}
                            onBlur={() => {
                              setTimeout(() => {
                                const activeElement = document.activeElement;
                                if (autocompleteRef.current && autocompleteRef.current.contains(activeElement)) {
                                  return;
                                }
                                setAutocompleteRow(null);
                                setAutocompleteSuggestions([]);
                              }, 200);
                            }}
                            onPaste={(e) => onPaste(e, 'signal', index)}
                            onKeyDown={(e) => {
                              onKeyDown(e, 'signal', index);
                              onAutocompleteKeyDown(e, index);
                            }}
                            placeholder=""
                            rows={1}
                            className={`w-full rounded border px-1 py-0.5 text-sm resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                              isUnmatchedSignal
                                ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                                : 'border-input bg-background'
                            }`}
                            style={{ minHeight: '1.5rem', maxHeight: '4rem', overflowY: 'hidden' }}
                          />
                          {autocompleteRow === index && autocompleteSuggestions.length > 0 && (
                            <div
                              ref={autocompleteRef}
                              className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg max-h-48 overflow-y-auto"
                              style={{ top: '100%', left: 0 }}
                            >
                              {autocompleteSuggestions.map((suggestion, sugIdx) => (
                                <div
                                  key={sugIdx}
                                  className={`px-3 py-2 text-sm cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900 ${
                                    sugIdx === selectedSuggestionIndex
                                      ? 'bg-blue-100 dark:bg-blue-900'
                                      : 'bg-white dark:bg-gray-800'
                                  }`}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    onApplyAutocompleteSuggestion(index, suggestion);
                                  }}
                                  onMouseEnter={() => onSelectedSuggestionIndexChange(sugIdx)}
                                >
                                  {suggestion}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        {rowCount >= maxRows && (
          <p className="text-xs text-muted-foreground mt-2 text-center">Maximum of {maxRows} rows reached</p>
        )}
      </CardContent>
    </Card>
  );
}
