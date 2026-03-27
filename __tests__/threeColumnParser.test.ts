import { parseThreeColumns } from '@/lib/parsing/threeColumnParser';

describe('parseThreeColumns (E7 / T7.05)', () => {
  it('returns no routes when columns are empty', () => {
    const r = parseThreeColumns([], [], []);
    expect(r.routes).toEqual([]);
    expect(r.unmatchedRoutes).toEqual([]);
  });

  it('labels-only: 1→1 when both sides have real labels and signal column empty', () => {
    const inputs = ['Cam 1', 'Cam 2'];
    const outputs = ['Mon 1', 'Mon 2'];
    const signals = ['', ''];
    const { routes, unmatchedRoutes } = parseThreeColumns(inputs, outputs, signals);
    expect(unmatchedRoutes).toHaveLength(0);
    expect(routes).toHaveLength(2);
    expect(routes[0]).toMatchObject({ input: 1, output: 1, isCustom: false });
    expect(routes[1]).toMatchObject({ input: 2, output: 2, isCustom: false });
  });

  it('skips ALL CAPS header-like first row', () => {
    const inputs = ['INPUT LABEL', 'Real Input'];
    const outputs = ['OUTPUT LABEL', 'Real Out'];
    const signals = ['SIGNAL/ROUTE', '1 → 2'];
    const { routes } = parseThreeColumns(inputs, outputs, signals);
    const dataRow = routes.find((r) => r.originalRow === 2);
    expect(dataRow).toBeDefined();
  });

  it('matches signal text to input label for custom route', () => {
    const inputs = ['Studio A', 'Studio B'];
    const outputs = ['Output 01', 'Output 02'];
    const signals = ['Studio A', 'Studio B'];
    const { routes, unmatchedRoutes } = parseThreeColumns(inputs, outputs, signals);
    expect(unmatchedRoutes.length).toBeLessThanOrEqual(2);
    expect(routes.length).toBeGreaterThanOrEqual(2);
    expect(routes.some((r) => r.isCustom)).toBe(true);
  });
});
