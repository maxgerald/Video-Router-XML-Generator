/** Default Videohub-style labels (e.g. Input 01, Output 12). */
export function generateDefaultLabels(count: number, prefix: string): string[] {
  return Array.from({ length: count }, (_, i) => `${prefix} ${String(i + 1).padStart(2, '0')}`);
}
