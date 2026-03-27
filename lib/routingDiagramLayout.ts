/**
 * Pure layout data for the routing diagram (E3). Keeps SVG rendering testable.
 */

export const MAX_DIAGRAM_EDGES = 200;

export interface DiagramNode {
  id: string;
  side: 'in' | 'out';
  port: number;
  label: string;
}

export interface DiagramEdge {
  id: string;
  inputPort: number;
  outputPort: number;
  label: string;
}

export interface RoutingDiagramLayout {
  nodesIn: DiagramNode[];
  nodesOut: DiagramNode[];
  edges: DiagramEdge[];
  edgeCapApplied: boolean;
  truncatedEdgeCount: number;
  slotHeight: number;
  svgWidth: number;
  svgHeight: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/**
 * Build node lists and a capped edge list for SVG rendering.
 */
export function buildRoutingDiagramLayout(
  routes: Array<{ input: number; output: number; label: string }>,
  inputCount: number,
  outputCount: number,
  inputLabels: string[],
  outputLabels: string[],
  maxEdges: number = MAX_DIAGRAM_EDGES
): RoutingDiagramLayout {
  const nodesIn: DiagramNode[] = [];
  for (let p = 1; p <= inputCount; p++) {
    const raw = inputLabels[p - 1]?.trim() || '';
    nodesIn.push({
      id: `in-${p}`,
      side: 'in',
      port: p,
      label: raw || `In ${p}`,
    });
  }

  const nodesOut: DiagramNode[] = [];
  for (let p = 1; p <= outputCount; p++) {
    const raw = outputLabels[p - 1]?.trim() || '';
    nodesOut.push({
      id: `out-${p}`,
      side: 'out',
      port: p,
      label: raw || `Out ${p}`,
    });
  }

  const capped = routes.slice(0, maxEdges);
  const edges: DiagramEdge[] = capped.map((r, i) => ({
    id: `e-${r.input}-${r.output}-${i}`,
    inputPort: r.input,
    outputPort: r.output,
    label: r.label,
  }));

  const rows = Math.max(inputCount, outputCount, 1);
  const slotHeight = clamp(600 / rows, 14, 28);
  const svgHeight = Math.max(120, rows * slotHeight + 48);
  const svgWidth = 520;

  return {
    nodesIn,
    nodesOut,
    edges,
    edgeCapApplied: routes.length > maxEdges,
    truncatedEdgeCount: routes.length - capped.length,
    slotHeight,
    svgWidth,
    svgHeight,
  };
}
