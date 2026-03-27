import { generateDefaultLabels } from '@/lib/generateDefaultLabels';

describe('generateDefaultLabels', () => {
  it('pads numbers and uses prefix', () => {
    expect(generateDefaultLabels(3, 'Input')).toEqual(['Input 01', 'Input 02', 'Input 03']);
  });

  it('returns empty array for zero count', () => {
    expect(generateDefaultLabels(0, 'Output')).toEqual([]);
  });
});
