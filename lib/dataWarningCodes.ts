/**
 * E5 / T5.01 — Stable warning vocabulary for UI and docs.
 *
 * T5.03 (block vs warn):
 * - **Blocking:** `validateMapping` errors (no valid routes / port range); pre-download
 *   `validateBeforeDownload` failures (XML or labels file fails structural checks).
 * - **Non-blocking:** `validateMapping` warnings (e.g. duplicate routes); empty labels
 *   warnings inside `validateGeneratedTXT`; XML structure warnings that do not set `isValid: false`.
 */

/** Values used as `DataWarning.type` in `components/DataWarnings.tsx`. */
export const DATA_WARNING_UI_TYPES = [
  'missing_input_labels',
  'missing_output_labels',
  'missing_routes',
  'truncated_labels',
  'duplicate_route',
  'general',
] as const;

export type DataWarningUiType = (typeof DATA_WARNING_UI_TYPES)[number];

/**
 * Semantic codes aligned with `lib/utils/missingDataHandlers.ts` outcomes
 * (for use when wiring those handlers into `createWarningsFromMissingData`).
 */
export const MISSING_DATA_WARNING_CODE = {
  INPUT_DEFAULTS_FILLED: 'missing_input_labels',
  OUTPUT_DEFAULTS_FILLED: 'missing_output_labels',
  ROUTES_FILLED_OR_SKIPPED: 'missing_routes',
} as const;

/** Substrings emitted by `validateMapping` (free text; use for grouping / T5.10 dedupe). */
export const VALIDATE_MAPPING_WARNING_MARKERS = {
  DUPLICATE_ROUTE: 'Duplicate route',
} as const;
