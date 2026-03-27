'use client';

import React, { forwardRef } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface DownloadActionsProps {
  isGenerating: boolean;
  selectedModel: string;
  customInputs: string;
  customOutputs: string;
  validation: { validRoutes: unknown[] } | null;
  onDownloadXml: () => void;
  onDownloadLabels: () => void;
  onDownloadBoth: () => void;
}

export const DownloadActions = forwardRef<HTMLDivElement, DownloadActionsProps>(
  function DownloadActions(
    {
      isGenerating,
      selectedModel,
      customInputs,
      customOutputs,
      validation,
      onDownloadXml,
      onDownloadLabels,
      onDownloadBoth,
    },
    ref
  ) {
    const routeCount = validation?.validRoutes?.length ?? 0;

    return (
      <div ref={ref} className="flex flex-row gap-3 justify-center scroll-mt-6">
        <Button
          id="download-videohub-xml"
          onClick={onDownloadXml}
          disabled={
            !selectedModel ||
            isGenerating ||
            !validation ||
            routeCount === 0 ||
            (selectedModel === 'custom' && (!customInputs || !customOutputs))
          }
          size="lg"
          className="min-w-[180px]"
        >
          <Download className="h-4 w-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Download XML'}
        </Button>
        <Button
          id="download-labels-txt"
          onClick={onDownloadLabels}
          disabled={!selectedModel || isGenerating || !validation || routeCount === 0}
          size="lg"
          className="min-w-[180px] bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Download className="h-4 w-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Download Labels TXT'}
        </Button>
        <Button
          id="download-both-zip"
          onClick={onDownloadBoth}
          disabled={!selectedModel || isGenerating || !validation || routeCount === 0}
          size="lg"
          variant="default"
          className="min-w-[180px] bg-blue-600 hover:bg-blue-700"
        >
          <Download className="h-4 w-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Download Both (ZIP)'}
        </Button>
      </div>
    );
  }
);
