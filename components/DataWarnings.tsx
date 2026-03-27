'use client';

import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/**
 * Data Warnings Component
 * Displays warnings about missing/incomplete data in a non-intrusive way
 */

export interface DataWarning {
  type:
    | 'missing_input_labels'
    | 'missing_output_labels'
    | 'missing_routes'
    | 'truncated_labels'
    | 'duplicate_route'
    | 'general';
  message: string;
  count?: number;
  details?: string[];
}

interface DataWarningsProps {
  warnings: DataWarning[];
  onDismiss?: () => void;
  onAcknowledge?: () => void;
}

export function DataWarnings({ warnings, onDismiss, onAcknowledge }: DataWarningsProps) {
  if (!warnings || warnings.length === 0) {
    return null;
  }

  const groupedWarnings = warnings.reduce((acc, warning) => {
    const key = warning.type;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(warning);
    return acc;
  }, {} as Record<string, DataWarning[]>);

  return (
    <Card className="border-yellow-200 bg-yellow-50/50 mb-4">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-base text-yellow-800">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <span>Data Warnings ({warnings.length})</span>
          </CardTitle>
          {onDismiss && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="h-6 w-6 p-0 text-yellow-600 hover:text-yellow-800"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {Object.entries(groupedWarnings).map(([type, typeWarnings]) => (
            <div key={type} className="text-sm">
              {typeWarnings.map((warning, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  {type === 'duplicate_route' && index === 0 && (
                    <div className="mb-2 rounded border border-yellow-200 bg-yellow-50/80 p-2 text-xs text-yellow-800">
                      <p className="font-medium">Duplicate routes</p>
                      <p className="mt-1 text-yellow-700">
                        Multiple rows use the same Input → Output pair. Only the first occurrence is used in the generated XML.
                      </p>
                    </div>
                  )}
                  <p className="text-yellow-800 font-medium">{warning.message}</p>
                  {warning.details && warning.details.length > 0 && (
                    <ul className="mt-1 ml-4 list-disc text-yellow-700 space-y-1">
                      {warning.details.slice(0, 5).map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                      {warning.details.length > 5 && (
                        <li className="text-yellow-600 italic">
                          ...and {warning.details.length - 5} more
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
        
        {onAcknowledge && (
          <div className="mt-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onAcknowledge}
              className="text-yellow-800 border-yellow-300 hover:bg-yellow-100"
            >
              Continue Anyway
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Helper function to create warnings from missing data handlers
 */
export function createWarningsFromMissingData(
  inputLabelsResult?: { missingCount: number; warnings: string[] },
  outputLabelsResult?: { missingCount: number; warnings: string[] },
  routesResult?: { missingCount: number; warnings: string[] }
): DataWarning[] {
  const warnings: DataWarning[] = [];

  if (inputLabelsResult && inputLabelsResult.missingCount > 0) {
    warnings.push({
      type: 'missing_input_labels',
      message: inputLabelsResult.warnings[0] || `${inputLabelsResult.missingCount} input label(s) were missing and filled with defaults.`,
      count: inputLabelsResult.missingCount,
    });
  }

  if (outputLabelsResult && outputLabelsResult.missingCount > 0) {
    warnings.push({
      type: 'missing_output_labels',
      message: outputLabelsResult.warnings[0] || `${outputLabelsResult.missingCount} output label(s) were missing and filled with defaults.`,
      count: outputLabelsResult.missingCount,
    });
  }

  if (routesResult && routesResult.missingCount > 0) {
    warnings.push({
      type: 'missing_routes',
      message: routesResult.warnings[0] || `${routesResult.missingCount} route(s) were missing and filled using your selected strategy.`,
      count: routesResult.missingCount,
    });
  }

  return warnings;
}
