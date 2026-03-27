'use client';

import React from 'react';
import { Download, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

/**
 * Template Download Component
 * Provides a downloadable CSV template and instructions when parsing fails
 */

interface TemplateDownloadProps {
  onTryAgain?: () => void;
}

export function TemplateDownload({ onTryAgain }: TemplateDownloadProps) {
  const handleDownloadTemplate = () => {
    // Template content
    const templateContent = `Input Labels,Output Labels,Signal/Route
Camera 1,PGM,1 → 1
Graphics,PVW,2 → 2
Recorder,Stream,3 → 3`;

    // Create blob and download
    const blob = new Blob([templateContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'videohub-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-base text-blue-800">
          <FileText className="h-5 w-5 text-blue-600" />
          <span>Need Help Formatting Your Data?</span>
        </CardTitle>
        <CardDescription className="text-blue-700">
          Download a template file to see the correct format, then format your data and try again.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white p-4 rounded border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Required Format:</h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc ml-5">
            <li><strong>Column 1:</strong> Input Labels (e.g., {'"'}Camera 1{'"'}, {'"'}Graphics{'"'})</li>
            <li><strong>Column 2:</strong> Output Labels (e.g., {'"'}PGM{'"'}, {'"'}PVW{'"'}, {'"'}Stream{'"'})</li>
            <li><strong>Column 3:</strong> Signal/Route (format: {'"'}1 → 5{'"'} or {'"'}Input → Output{'"'})</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            onClick={handleDownloadTemplate}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="h-4 w-4" />
            <span>Download Template CSV</span>
          </Button>
          
          {onTryAgain && (
            <Button
              variant="outline"
              onClick={onTryAgain}
              className="border-blue-300 text-blue-800 hover:bg-blue-100"
            >
              Try Again
            </Button>
          )}
        </div>

        <div className="flex items-start space-x-2 text-sm text-blue-700 bg-blue-100/50 p-3 rounded">
          <AlertCircle className="h-4 w-4 mt-0.5 text-blue-600 flex-shrink-0" />
          <div>
            <p className="font-medium mb-1">Instructions:</p>
            <ol className="list-decimal ml-4 space-y-1">
              <li>Download the template file</li>
              <li>Open it in Excel, Google Sheets, or a text editor</li>
              <li>Replace the example data with your own routing information</li>
              <li>Copy and paste your formatted data back into the app</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
