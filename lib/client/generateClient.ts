/**
 * Client-side XML generation utilities
 * These functions replace the /api/generate route for static hosting compatibility
 */

import { buildVideohubXmlFromRoutes } from '@/lib/videohubXmlFromRoutes';

export interface GenerateResult {
  xml: string;
  filename: string;
}

/**
 * Generate XML client-side — same implementation as POST /api/generate (T3.01).
 */
export function generateXmlClient(
  routes: Array<{
    input: number;
    output: number;
    label: string;
  }>,
  modelKey: string
): GenerateResult {
  const built = buildVideohubXmlFromRoutes(routes, modelKey);
  return { xml: built.xml, filename: built.filename };
}

/**
 * Download XML file (client-side)
 */
export function downloadXml(xml: string, filename: string): void {
  const blob = new Blob([xml], { type: 'application/xml' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

