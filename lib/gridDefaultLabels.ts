/** Shared default-label check for the three-column grid (Input N / Output N placeholders). */
export function isDefaultGridLabel(
  value: string,
  index: number,
  column: 'input' | 'output' | 'signal'
): boolean {
  if (column === 'signal') return false;
  const expectedDefault =
    column === 'input'
      ? `Input ${String(index + 1).padStart(2, '0')}`
      : `Output ${String(index + 1).padStart(2, '0')}`;
  return value.trim() === expectedDefault;
}
