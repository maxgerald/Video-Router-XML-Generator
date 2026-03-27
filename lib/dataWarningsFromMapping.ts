import type { DataWarning } from '@/components/DataWarnings';
import { VALIDATE_MAPPING_WARNING_MARKERS } from '@/lib/dataWarningCodes';

/**
 * Maps `validateMapping` warning strings into `DataWarning` rows for `DataWarnings`.
 * Duplicate-route lines are merged into one card (T5.10).
 */
export function dataWarningsFromMappingMessages(messages: string[]): DataWarning[] {
  const marker = VALIDATE_MAPPING_WARNING_MARKERS.DUPLICATE_ROUTE;
  const duplicates = messages.filter((m) => m.includes(marker));
  const others = messages.filter((m) => !m.includes(marker));
  const out: DataWarning[] = [];

  if (duplicates.length > 0) {
    out.push({
      type: 'duplicate_route',
      message:
        duplicates.length === 1
          ? duplicates[0]
          : `${duplicates.length} duplicate route rows detected. Only the first of each Input → Output pair is used in the generated XML.`,
      count: duplicates.length,
      details: duplicates.length > 1 ? duplicates : undefined,
    });
  }

  for (const message of others) {
    out.push({ type: 'general', message });
  }

  return out;
}
