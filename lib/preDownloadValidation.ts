import { getVideohubModel, createCustomModel, type VideohubModel } from '@/lib/models';
import {
  buildVideohubXmlFromRoutes,
  type GenerationRoute,
} from '@/lib/videohubXmlFromRoutes';
import {
  validateGeneratedXML,
  buildVideohubLabels,
  validateGeneratedTXT,
} from '@/lib/buildVideohubXml';

function resolveModel(modelKey: string): VideohubModel | null {
  let model = getVideohubModel(modelKey);
  if (!model && modelKey.startsWith('custom-')) {
    const match = modelKey.match(/^custom-(\d+)x(\d+)$/);
    if (match) {
      model = createCustomModel(parseInt(match[1], 10), parseInt(match[2], 10));
    }
  }
  return model ?? null;
}

export type PreDownloadFileType = 'xml' | 'labels' | 'both';

export type PreDownloadValidationResult =
  | { ok: true }
  | { ok: false; message: string };

/**
 * E5 / T5.04–T5.07 — Re-run generators client-side and validate output before starting download.
 * Fails closed: any XML/labels **error** from validators blocks the download.
 */
export function validateBeforeDownload(
  fileType: PreDownloadFileType,
  modelKey: string,
  routes: GenerationRoute[],
  inputLabels: string[],
  outputLabels: string[]
): PreDownloadValidationResult {
  const model = resolveModel(modelKey);
  if (!model) {
    return { ok: false, message: 'Invalid model configuration. Select a model and try again.' };
  }

  const isVideohubDevice = !modelKey.startsWith('custom-') && getVideohubModel(modelKey) !== null;

  if (fileType === 'xml' || fileType === 'both') {
    if (routes.length === 0) {
      return {
        ok: false,
        message: 'No routes to export. Add routing data before downloading XML.',
      };
    }
    try {
      const built = buildVideohubXmlFromRoutes(routes, modelKey);
      const xmlVal = validateGeneratedXML(built.xml, built.xmlRoutes, built.model);
      if (!xmlVal.isValid) {
        return {
          ok: false,
          message: `XML did not pass final checks: ${xmlVal.errors.join(' ')} Fix the issues shown in Validation above, then try again.`,
        };
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      return {
        ok: false,
        message: `Cannot build XML for download: ${msg}`,
      };
    }
  }

  if ((fileType === 'labels' || fileType === 'both') && isVideohubDevice) {
    const txt = buildVideohubLabels(inputLabels, outputLabels, model);
    const txtVal = validateGeneratedTXT(txt, model, inputLabels, outputLabels);
    if (!txtVal.isValid) {
      return {
        ok: false,
        message: `Labels file did not pass final checks: ${txtVal.errors.join(' ')} Adjust labels or model, then try again.`,
      };
    }
  }

  return { ok: true };
}
