/**
 * Single code path for Videohub XML bytes/string used by:
 * - POST /api/generate
 * - Client preview & download parity (E3 / T3.01)
 */

import { getVideohubModel, createCustomModel, type VideohubModel } from '@/lib/models';
import {
  buildVideohubXml,
  generateXmlFilename,
  type RouteData,
} from '@/lib/buildVideohubXml';

export type GenerationRoute = { input: number; output: number; label: string };

export function resolveGenerationModel(modelKey: string): VideohubModel | null {
  let model = getVideohubModel(modelKey);
  if (!model && modelKey.startsWith('custom-')) {
    const match = modelKey.match(/custom-(\d+)x(\d+)/);
    if (match) {
      const inputs = parseInt(match[1], 10);
      const outputs = parseInt(match[2], 10);
      model = createCustomModel(inputs, outputs);
    }
  }
  return model ?? null;
}

export function validateRoutesAgainstModel(
  routes: GenerationRoute[],
  model: VideohubModel
): string[] {
  const errors: string[] = [];
  routes.forEach((route, index) => {
    if (route.input < 1 || route.input > model.inputs) {
      errors.push(`Route ${index + 1}: Input ${route.input} is out of range (1-${model.inputs})`);
    }
    if (route.output < 1 || route.output > model.outputs) {
      errors.push(`Route ${index + 1}: Output ${route.output} is out of range (1-${model.outputs})`);
    }
  });
  return errors;
}

export interface BuiltVideohubXml {
  xml: string;
  model: VideohubModel;
  xmlRoutes: RouteData[];
  filename: string;
}

/**
 * Build the same XML string the download endpoint returns for `fileType: 'xml'`.
 */
export function buildVideohubXmlFromRoutes(
  routes: GenerationRoute[],
  modelKey: string
): BuiltVideohubXml {
  const model = resolveGenerationModel(modelKey);
  if (!model) {
    throw new Error(`Invalid model key: ${modelKey}`);
  }
  const errors = validateRoutesAgainstModel(routes, model);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }
  const xmlRoutes: RouteData[] = routes.map((route) => ({
    input: route.input,
    output: route.output,
    label: route.label,
  }));
  const xml = buildVideohubXml(xmlRoutes, model);
  const filename = generateXmlFilename(model, xmlRoutes.length);
  return { xml, model, xmlRoutes, filename };
}
