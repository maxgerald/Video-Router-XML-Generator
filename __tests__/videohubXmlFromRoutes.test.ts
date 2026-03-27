import {
  buildVideohubXmlFromRoutes,
  resolveGenerationModel,
  validateRoutesAgainstModel,
} from '@/lib/videohubXmlFromRoutes';

describe('videohubXmlFromRoutes', () => {
  it('builds XML matching preset 8x8 model', () => {
    const routes = [{ input: 1, output: 1, label: 'Test' }];
    const built = buildVideohubXmlFromRoutes(routes, 'videohub-8x8');
    expect(built.xml).toContain('<VideohubConfig');
    expect(built.xml).toMatch(/<RouteCount>\s*1\s*<\/RouteCount>/);
    expect(built.filename).toMatch(/\.xml$/);
  });

  it('rejects out-of-range routes', () => {
    const model = resolveGenerationModel('videohub-8x8');
    expect(model).not.toBeNull();
    const err = validateRoutesAgainstModel([{ input: 99, output: 1, label: 'x' }], model!);
    expect(err.length).toBeGreaterThan(0);
  });
});
