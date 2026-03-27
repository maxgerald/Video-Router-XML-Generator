import { BUNDLED_EXAMPLES, getBundledExample } from '@/lib/bundledExamples';

describe('bundledExamples', () => {
  it('includes 8×8, 12×12, 40×40, and blank', () => {
    expect(BUNDLED_EXAMPLES.map((e) => e.id).sort()).toEqual(['12x12', '40x40', '8x8', 'blank'].sort());
  });

  it('keeps column lengths aligned per example', () => {
    for (const ex of BUNDLED_EXAMPLES) {
      expect(ex.outputLabels.length).toBe(ex.inputLabels.length);
      expect(ex.signalRoutes.length).toBe(ex.inputLabels.length);
    }
  });

  it('maps examples to preset model keys except blank', () => {
    expect(getBundledExample('8x8')?.modelKey).toBe('videohub-8x8');
    expect(getBundledExample('12x12')?.modelKey).toBe('videohub-12x12');
    expect(getBundledExample('40x40')?.modelKey).toBe('videohub-40x40');
    expect(getBundledExample('blank')?.modelKey).toBe('');
  });
});
