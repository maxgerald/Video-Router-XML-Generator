'use client';

import React, { useMemo, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronDown, ChevronUp, Network } from 'lucide-react';
import { buildRoutingDiagramLayout, MAX_DIAGRAM_EDGES } from '@/lib/routingDiagramLayout';

/** Okabe–Ito–inspired strokes (color-blind friendly, T3.13). */
const EDGE_STROKES = [
  '#0072B2',
  '#D55E00',
  '#009E73',
  '#CC79A7',
  '#E69F00',
  '#56B4E9',
];

export interface RoutingDiagramProps {
  routes: Array<{ input: number; output: number; label: string }>;
  inputCount: number;
  outputCount: number;
  inputLabels: string[];
  outputLabels: string[];
  defaultOpen?: boolean;
}

type Highlight = { side: 'in' | 'out'; port: number } | null;

export default function RoutingDiagram({
  routes,
  inputCount,
  outputCount,
  inputLabels,
  outputLabels,
  defaultOpen = true,
}: RoutingDiagramProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [highlight, setHighlight] = useState<Highlight>(null);
  const [zoom, setZoom] = useState(1);

  const layout = useMemo(
    () => buildRoutingDiagramLayout(routes, inputCount, outputCount, inputLabels, outputLabels, MAX_DIAGRAM_EDGES),
    [routes, inputCount, outputCount, inputLabels, outputLabels]
  );

  const xIn = 56;
  const xOut = layout.svgWidth - 56;

  // Normalize vertical spacing when many ports
  const yIn = useCallback((port: number) => {
    const total = layout.nodesIn.length;
    if (total === 0) return 0;
    const usable = layout.svgHeight - 48;
    return 24 + ((port - 0.5) / total) * usable;
  }, [layout.nodesIn.length, layout.svgHeight]);

  const yOut = useCallback(
    (port: number) => {
      const total = layout.nodesOut.length;
      if (total === 0) return 0;
      const usable = layout.svgHeight - 48;
      return 24 + ((port - 0.5) / total) * usable;
    },
    [layout.nodesOut.length, layout.svgHeight]
  );

  const edgeActive = useCallback(
    (inputPort: number, outputPort: number) => {
      if (!highlight) return true;
      if (highlight.side === 'in') return inputPort === highlight.port;
      return outputPort === highlight.port;
    },
    [highlight]
  );

  if (inputCount < 1 || outputCount < 1 || routes.length === 0) {
    return null;
  }

  return (
    <Card className="border-teal-200 dark:border-teal-900 bg-teal-50/30 dark:bg-teal-950/20">
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-teal-600 dark:text-teal-400 shrink-0" />
            <div>
              <CardTitle className="text-base">Routing map</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Inputs (left) → outputs (right). Up to {MAX_DIAGRAM_EDGES} edges shown for performance.
                {layout.edgeCapApplied
                  ? ` ${layout.truncatedEdgeCount} route(s) hidden — open downloads for the full set.`
                  : ''}
              </CardDescription>
            </div>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? 'Collapse routing map' : 'Expand routing map'}
            className="inline-flex self-start items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-sm hover:bg-accent"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </CardHeader>
      {open && (
        <CardContent className="pt-0 space-y-2">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> This map is a visual summary of your validated routes. The downloadable XML follows
            Blackmagic structure (buttons/list/meta); routing intent is reflected in your table and export metadata, not
            as individual edges inside the XML file.             Large routers: scroll the frame below; use zoom if labels crowd. Port order is linear, not geographic.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground">Diagram zoom</span>
            <Button type="button" variant="outline" size="sm" className="h-7 px-2" onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100))}>
              −
            </Button>
            <span className="tabular-nums w-12 text-center">{Math.round(zoom * 100)}%</span>
            <Button type="button" variant="outline" size="sm" className="h-7 px-2" onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.25) * 100) / 100))}>
              +
            </Button>
            <Button type="button" variant="ghost" size="sm" className="h-7 px-2" onClick={() => setZoom(1)}>
              Reset
            </Button>
          </div>
          <div className="overflow-auto max-h-[min(520px,60vh)] rounded-md border bg-background touch-pan-x touch-pan-y">
            <svg
              width={layout.svgWidth * zoom}
              height={layout.svgHeight * zoom}
              viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
              className="min-w-full block"
              role="img"
              aria-label="Routing diagram: inputs on the left linked to outputs on the right"
            >
              {layout.edges.map((edge, idx) => {
                const y1 = yIn(edge.inputPort);
                const y2 = yOut(edge.outputPort);
                const active = edgeActive(edge.inputPort, edge.outputPort);
                const mx = (xIn + xOut) / 2;
                const d = `M ${xIn} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${xOut} ${y2}`;
                const stroke = EDGE_STROKES[idx % EDGE_STROKES.length];
                return (
                  <g key={edge.id} opacity={active ? 0.9 : 0.12}>
                    <path
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={active ? 2 : 1}
                      strokeLinecap="round"
                    >
                      <title>{`In ${edge.inputPort} → Out ${edge.outputPort}: ${edge.label}`}</title>
                    </path>
                  </g>
                );
              })}

              {layout.nodesIn.map((n) => {
                const y = yIn(n.port);
                const sel = highlight?.side === 'in' && highlight.port === n.port;
                return (
                  <g key={n.id}>
                    <circle
                      cx={xIn}
                      cy={y}
                      r={sel ? 7 : 5}
                      fill={sel ? '#0072B2' : '#f8fafc'}
                      stroke="#0072B2"
                      strokeWidth={2}
                      className="cursor-pointer"
                      onClick={() =>
                        setHighlight((h) =>
                          h?.side === 'in' && h.port === n.port ? null : { side: 'in', port: n.port }
                        )
                      }
                    >
                      <title>{`Input ${n.port}: ${n.label}`}</title>
                    </circle>
                    <text
                      x={xIn - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="currentColor"
                      className="text-[10px] font-medium pointer-events-none text-foreground"
                    >
                      {n.port}
                    </text>
                  </g>
                );
              })}

              {layout.nodesOut.map((n) => {
                const y = yOut(n.port);
                const sel = highlight?.side === 'out' && highlight.port === n.port;
                return (
                  <g key={n.id}>
                    <circle
                      cx={xOut}
                      cy={y}
                      r={sel ? 7 : 5}
                      fill={sel ? '#009E73' : '#f8fafc'}
                      stroke="#009E73"
                      strokeWidth={2}
                      className="cursor-pointer"
                      onClick={() =>
                        setHighlight((h) =>
                          h?.side === 'out' && h.port === n.port ? null : { side: 'out', port: n.port }
                        )
                      }
                    >
                      <title>{`Output ${n.port}: ${n.label}`}</title>
                    </circle>
                    <text
                      x={xOut + 10}
                      y={y + 4}
                      textAnchor="start"
                      fill="currentColor"
                      className="text-[10px] font-medium pointer-events-none text-foreground"
                    >
                      {n.port}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
