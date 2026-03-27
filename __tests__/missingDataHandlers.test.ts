import { handleMissingRoutes } from '@/lib/utils/missingDataHandlers';

describe('handleMissingRoutes (E7 / T7.02)', () => {
  const ins = ['Cam A', 'Cam B', 'Cam C'];
  const outs = ['Out 1', 'Out 2', 'Out 3'];

  it('parallel mode: empty signal column yields Input N → Output N routes', () => {
    const signals = ['', '', ''];
    const { routes, warnings } = handleMissingRoutes(signals, ins, outs, 'parallel');
    expect(routes).toHaveLength(3);
    expect(routes[0]).toMatchObject({ input: 1, output: 1 });
    expect(routes[1]).toMatchObject({ input: 2, output: 2 });
    expect(routes[2]).toMatchObject({ input: 3, output: 3 });
    expect(warnings.some((w) => w.includes('parallel'))).toBe(true);
  });

  it('specific mode: empty signal column routes all outputs to one input', () => {
    const signals = ['', '', ''];
    const { routes, warnings } = handleMissingRoutes(signals, ins, outs, 'specific', 2);
    expect(routes).toHaveLength(3);
    expect(routes.every((r) => r.input === 2)).toBe(true);
    expect(routes.map((r) => r.output)).toEqual([1, 2, 3]);
    expect(warnings.some((w) => w.includes('specific'))).toBe(true);
  });

  it('skip mode: no routes when signal column empty', () => {
    const signals = ['', '', ''];
    const { routes, warnings } = handleMissingRoutes(signals, ins, outs, 'skip');
    expect(routes).toHaveLength(0);
    expect(warnings.some((w) => w.includes('Only labels'))).toBe(true);
  });
});
