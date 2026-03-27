import { validateBeforeDownload } from '@/lib/preDownloadValidation';

describe('validateBeforeDownload (E5)', () => {
  const eightIn = Array.from({ length: 8 }, () => 'In');
  const eightOut = Array.from({ length: 8 }, () => 'Out');

  it('allows XML when routes and model are valid (T5.04)', () => {
    const r = validateBeforeDownload(
      'xml',
      'videohub-8x8',
      [{ input: 1, output: 1, label: 'A' }],
      [],
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('blocks XML when there are no routes (T5.04)', () => {
    const r = validateBeforeDownload('xml', 'videohub-8x8', [], [], []);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.message).toMatch(/no routes/i);
    }
  });

  it('blocks XML when a route is out of model range (T5.09)', () => {
    const r = validateBeforeDownload(
      'xml',
      'videohub-8x8',
      [{ input: 9, output: 1, label: 'x' }],
      [],
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.message.length).toBeGreaterThan(10);
    }
  });

  it('validates labels for stock Videohub device (T5.05, T5.07)', () => {
    const r = validateBeforeDownload('labels', 'videohub-8x8', [], eightIn, eightOut);
    expect(r).toEqual({ ok: true });
  });

  it('runs both validators for ZIP path on stock device (T5.07)', () => {
    const r = validateBeforeDownload(
      'both',
      'videohub-8x8',
      [{ input: 1, output: 1, label: 'A' }],
      eightIn,
      eightOut
    );
    expect(r).toEqual({ ok: true });
  });

  it('skips labels validator for custom model (ZIP still checks XML only)', () => {
    const r = validateBeforeDownload(
      'both',
      'custom-4x4',
      [{ input: 1, output: 1, label: 'A' }],
      ['a'],
      ['b']
    );
    expect(r).toEqual({ ok: true });
  });
});
