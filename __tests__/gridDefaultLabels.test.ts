import { isDefaultGridLabel } from '@/lib/gridDefaultLabels';

describe('isDefaultGridLabel', () => {
  it('detects default input label for row index', () => {
    expect(isDefaultGridLabel('Input 01', 0, 'input')).toBe(true);
    expect(isDefaultGridLabel('Input 02', 1, 'input')).toBe(true);
    expect(isDefaultGridLabel('Camera 1', 0, 'input')).toBe(false);
  });

  it('never treats signal column as default', () => {
    expect(isDefaultGridLabel('', 0, 'signal')).toBe(false);
  });
});
