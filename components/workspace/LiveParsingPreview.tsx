'use client';

import React from 'react';
import { Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { GridUnmatchedRoute } from '@/components/workspace/ThreeColumnGrid';

export interface ParsedRoutePreviewRow {
  input: number;
  output: number;
  label: string;
  inputLabel?: string;
  outputLabel?: string;
}

export interface LiveParsingPreviewProps {
  parsedRoutes: ParsedRoutePreviewRow[];
  signalRoutes: string[];
  unmatchedRoutes: GridUnmatchedRoute[];
  suggestionAppliedRow: number | null;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
  onUnmatchedRouteClick: (rowIndex: number) => void;
  onSuggestionClick: (rowIndex: number, suggestionLabel: string) => void;
}

export function LiveParsingPreview({
  parsedRoutes,
  signalRoutes,
  unmatchedRoutes,
  suggestionAppliedRow,
  isPreviewOpen,
  onTogglePreview,
  onUnmatchedRouteClick,
  onSuggestionClick,
}: LiveParsingPreviewProps) {
  if (parsedRoutes.length === 0) return null;

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-base">
            <Eye className="h-5 w-5 text-blue-600" />
            <span>Live Parsing Preview</span>
          </CardTitle>
          <button
            type="button"
            aria-label={isPreviewOpen ? 'Minimize preview' : 'Expand preview'}
            className="inline-flex items-center justify-center rounded hover:bg-blue-100 p-1 transition-colors"
            onClick={onTogglePreview}
          >
            {isPreviewOpen ? (
              <ChevronUp className="h-4 w-4 text-blue-700" />
            ) : (
              <ChevronDown className="h-4 w-4 text-blue-700" />
            )}
          </button>
        </div>
        <CardDescription>
          The system is detecting {parsedRoutes.length} route{parsedRoutes.length !== 1 ? 's' : ''} from your input
        </CardDescription>
      </CardHeader>
      {isPreviewOpen && (
        <CardContent>
          <div className="max-h-[300px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="[&>th]:py-1 [&>th]:px-2">
                  <TableHead className="w-20">Input #</TableHead>
                  <TableHead className="w-20">Output #</TableHead>
                  <TableHead>Input Label</TableHead>
                  <TableHead>Output Label</TableHead>
                  <TableHead>Route Label</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedRoutes.slice(0, 20).map((route, idx) => {
                  let matchedUnmatchedRoute: GridUnmatchedRoute | null = null;
                  for (const ur of unmatchedRoutes) {
                    if (ur.signalRoute === route.label) {
                      matchedUnmatchedRoute = ur;
                      break;
                    }
                    const rowIndex = ur.originalRow - 1;
                    if (rowIndex >= 0 && rowIndex < signalRoutes.length) {
                      const signalAtRow = signalRoutes[rowIndex]?.trim() || '';
                      if (signalAtRow === route.label) {
                        matchedUnmatchedRoute = ur;
                        break;
                      }
                    }
                  }
                  const isUnmatched = matchedUnmatchedRoute !== null;
                  const unmatchedRoute = matchedUnmatchedRoute;

                  return (
                    <TableRow key={idx} className={`[&>td]:py-1 [&>td]:px-2 ${isUnmatched ? 'bg-red-50 dark:bg-red-900/20' : ''}`}>
                      <TableCell className="font-mono font-medium text-center">{route.input}</TableCell>
                      <TableCell className="font-mono font-medium text-center">{route.output}</TableCell>
                      <TableCell className="text-sm">{route.inputLabel || '-'}</TableCell>
                      <TableCell className="text-sm">{route.outputLabel || '-'}</TableCell>
                      <TableCell className={`text-sm ${isUnmatched ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>
                        <span
                          className={isUnmatched ? 'cursor-pointer hover:underline' : ''}
                          onClick={() => {
                            if (isUnmatched && unmatchedRoute) {
                              onUnmatchedRouteClick(unmatchedRoute.originalRow - 1);
                            }
                          }}
                        >
                          {route.label}
                        </span>
                        {isUnmatched && unmatchedRoute && unmatchedRoute.closestMatches.length > 0 && (
                          <div className="text-xs text-red-500 mt-1">
                            {suggestionAppliedRow === unmatchedRoute.originalRow - 1 ? (
                              <span className="text-green-600 font-medium">Route Data Applied</span>
                            ) : (
                              <>
                                No match found. Did you mean:{' '}
                                {unmatchedRoute.closestMatches.slice(0, 2).map((m, midx) => (
                                  <span key={midx}>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onSuggestionClick(unmatchedRoute.originalRow - 1, m.label);
                                      }}
                                      className="text-blue-600 hover:text-blue-800 hover:underline font-medium cursor-pointer"
                                    >
                                      {m.label}
                                    </button>
                                    {midx < unmatchedRoute.closestMatches.slice(0, 2).length - 1 && ', '}
                                  </span>
                                ))}
                                ?
                              </>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {parsedRoutes.length > 20 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
                      ... and {parsedRoutes.length - 20} more route{parsedRoutes.length - 20 !== 1 ? 's' : ''}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
