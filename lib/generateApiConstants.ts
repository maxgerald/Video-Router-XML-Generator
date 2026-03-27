/** Max JSON body size for POST `/api/generate` (E8 / T8.04). Matches import cap so oversized payloads fail fast. */
export const MAX_GENERATE_BODY_BYTES = 10 * 1024 * 1024;

export const MAX_GENERATE_BODY_MB = MAX_GENERATE_BODY_BYTES / (1024 * 1024);
