'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { XMLValidationResult } from '@/lib/buildVideohubXml';
import type { VideohubModel } from '@/lib/models';

const XmlPreviewPanel = dynamic(() => import('@/components/XmlPreviewPanel'), { ssr: false });
const RoutingDiagram = dynamic(() => import('@/components/RoutingDiagram'), { ssr: false });

export interface XmlRoutingPreviewSectionProps {
  fullXml: string;
  xmlValidation: XMLValidationResult | null;
  diagramModel: VideohubModel | null;
  diagramRoutes: Array<{ input: number; output: number; label: string }>;
  diagramInputLabels: string[];
  diagramOutputLabels: string[];
}

export function XmlRoutingPreviewSection({
  fullXml,
  xmlValidation,
  diagramModel,
  diagramRoutes,
  diagramInputLabels,
  diagramOutputLabels,
}: XmlRoutingPreviewSectionProps) {
  return (
    <div className="space-y-4">
      <XmlPreviewPanel fullXml={fullXml} xmlValidation={xmlValidation} />
      {diagramModel && diagramRoutes.length > 0 && (
        <RoutingDiagram
          routes={diagramRoutes}
          inputCount={diagramModel.inputs}
          outputCount={diagramModel.outputs}
          inputLabels={diagramInputLabels}
          outputLabels={diagramOutputLabels}
        />
      )}
    </div>
  );
}
