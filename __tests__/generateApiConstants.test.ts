import { MAX_GENERATE_BODY_BYTES, MAX_GENERATE_BODY_MB } from '@/lib/generateApiConstants';

describe('generateApiConstants', () => {
  it('uses 10MB cap aligned with import limit', () => {
    expect(MAX_GENERATE_BODY_BYTES).toBe(10 * 1024 * 1024);
    expect(MAX_GENERATE_BODY_MB).toBe(10);
  });
});
