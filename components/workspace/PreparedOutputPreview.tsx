'use client';

import React from 'react';
import { FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ParsedRoutePreviewRow } from '@/components/workspace/LiveParsingPreview';

export interface PreparedOutputPreviewProps {
  parsedRoutes: ParsedRoutePreviewRow[];
  isPreparedOutputOpen: boolean;
  onTogglePreparedOutput: () => void;
  applyTextTransformations: (text: string) => string;
  prependPortNumber: boolean;
  prependPortToInputLabels: boolean;
  prependPortToOutputLabels: boolean;
}

export function PreparedOutputPreview({
  parsedRoutes,
  isPreparedOutputOpen,
  onTogglePreparedOutput,
  applyTextTransformations,
  prependPortNumber,
  prependPortToInputLabels,
  prependPortToOutputLabels,
}: PreparedOutputPreviewProps) {
  return (
    <Card className="border-purple-200 bg-purple-50/50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-base">
            <FileText className="h-5 w-5 text-purple-600" />
            <span>Prepared Output Preview</span>
          </CardTitle>
          <button
            type="button"
            aria-label={isPreparedOutputOpen ? 'Minimize preview' : 'Expand preview'}
            className="inline-flex items-center justify-center rounded hover:bg-purple-100 p-1 transition-colors"
            onClick={onTogglePreparedOutput}
          >
            {isPreparedOutputOpen ? (
              <ChevronUp className="h-4 w-4 text-purple-700" />
            ) : (
              <ChevronDown className="h-4 w-4 text-purple-700" />
            )}
          </button>
        </div>
        <CardDescription>Preview of how your data will appear after modifications are applied</CardDescription>
      </CardHeader>
      {isPreparedOutputOpen && (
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
                  let modifiedInputLabel = applyTextTransformations(route.inputLabel || '');
                  let modifiedOutputLabel = applyTextTransformations(route.outputLabel || '');
                  const modifiedRouteLabel = applyTextTransformations(route.label || '');

                  if (prependPortNumber && prependPortToInputLabels) {
                    const inputPrefix = route.input < 10 ? `${route.input} ` : `${route.input} `;
                    modifiedInputLabel = inputPrefix + modifiedInputLabel;
                  }
                  if (prependPortNumber && prependPortToOutputLabels) {
                    const outputPrefix = route.output < 10 ? `${route.output} ` : `${route.output} `;
                    modifiedOutputLabel = outputPrefix + modifiedOutputLabel;
                  }

                  return (
                    <TableRow key={idx} className="[&>td]:py-1 [&>td]:px-2">
                      <TableCell className="font-mono font-medium text-center">{route.input}</TableCell>
                      <TableCell className="font-mono font-medium text-center">{route.output}</TableCell>
                      <TableCell className="text-sm">{modifiedInputLabel || '-'}</TableCell>
                      <TableCell className="text-sm">{modifiedOutputLabel || '-'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{modifiedRouteLabel || '-'}</TableCell>
                    </TableRow>
                  );
                })}
                {parsedRoutes.length > 20 && (
                  <TableRow className="[&>td]:py-1 [&>td]:px-2">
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
