import { buildRoutingDiagramLayout, MAX_DIAGRAM_EDGES } from '@/lib/routingDiagramLayout';

describe('buildRoutingDiagramLayout', () => {
  const routes = [
    { input: 1, output: 2, label: 'A' },
    { input: 2, output: 1, label: 'B' },
  ];

  it('creates aligned input/output nodes and edges', () => {
    const layout = buildRoutingDiagramLayout(routes, 4, 4, ['Cam 1', '', '', ''], ['', 'PGM', '', '']);
    expect(layout.nodesIn).toHaveLength(4);
    expect(layout.nodesOut).toHaveLength(4);
    expect(layout.nodesIn[0].label).toBe('Cam 1');
    expect(layout.edges).toHaveLength(2);
    expect(layout.edgeCapApplied).toBe(false);
    expect(layout.svgWidth).toBe(520);
    expect(layout.svgHeight).toBeGreaterThan(0);
  });

  it('caps edges at MAX_DIAGRAM_EDGES', () => {
    const many = Array.from({ length: MAX_DIAGRAM_EDGES + 50 }, (_, i) => ({
      input: (i % 8) + 1,
      output: (i % 8) + 1,
      label: `r${i}`,
    }));
    const layout = buildRoutingDiagramLayout(many, 8, 8, [], []);
    expect(layout.edges).toHaveLength(MAX_DIAGRAM_EDGES);
    expect(layout.edgeCapApplied).toBe(true);
    expect(layout.truncatedEdgeCount).toBe(50);
  });
});
