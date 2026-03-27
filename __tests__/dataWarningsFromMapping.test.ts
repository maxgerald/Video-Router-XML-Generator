import { dataWarningsFromMappingMessages } from '@/lib/dataWarningsFromMapping';

describe('dataWarningsFromMappingMessages (T5.10)', () => {
  it('merges multiple duplicate-route lines into one warning with details', () => {
    const w = dataWarningsFromMappingMessages([
      'Row 2: Duplicate route 1->2 detected',
      'Row 5: Duplicate route 1->2 detected',
      'No valid routes found in the data',
    ]);
    expect(w).toHaveLength(2);
    expect(w[0].type).toBe('duplicate_route');
    expect(w[0].count).toBe(2);
    expect(w[0].details).toHaveLength(2);
    expect(w[1].type).toBe('general');
    expect(w[1].message).toContain('No valid routes');
  });

  it('keeps a single duplicate as one message without details list', () => {
    const w = dataWarningsFromMappingMessages(['Row 3: Duplicate route 4->4 detected']);
    expect(w).toHaveLength(1);
    expect(w[0].type).toBe('duplicate_route');
    expect(w[0].details).toBeUndefined();
    expect(w[0].message).toContain('Row 3');
  });
});
