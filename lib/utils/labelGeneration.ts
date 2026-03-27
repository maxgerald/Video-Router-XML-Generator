/**
 * Label generation utilities
 */

/**
 * Generate default labels (e.g., "Input 01", "Input 02", ...)
 */
export function generateDefaultLabels(count: number, prefix: string): string[] {
  return Array.from({ length: count }, (_, i) => 
    `${prefix} ${String(i + 1).padStart(2, '0')}`
  );
}

