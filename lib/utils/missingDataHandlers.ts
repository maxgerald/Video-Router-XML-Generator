/**
 * Missing Data Handlers
 * Utilities for handling incomplete/missing data gracefully with defaults
 */

/**
 * Handle missing input labels by filling with defaults
 */
export function handleMissingInputLabels(
  inputLabels: string[],
  maxInputs: number
): {
  labels: string[];
  warnings: string[];
  missingCount: number;
} {
  const filledLabels = [...inputLabels];
  const warnings: string[] = [];
  let missingCount = 0;

  // Fill up to maxInputs with defaults
  for (let i = inputLabels.length; i < maxInputs; i++) {
    filledLabels.push(`Input ${String(i + 1).padStart(2, '0')}`);
    missingCount++;
  }

  // Check for empty strings in provided labels
  inputLabels.forEach((label, index) => {
    if (!label || !label.trim()) {
      filledLabels[index] = `Input ${String(index + 1).padStart(2, '0')}`;
      missingCount++;
    }
  });

  if (missingCount > 0) {
    warnings.push(`${missingCount} input label(s) were missing and filled with defaults.`);
  }

  return { labels: filledLabels, warnings, missingCount };
}

/**
 * Handle missing output labels by filling with defaults
 */
export function handleMissingOutputLabels(
  outputLabels: string[],
  maxOutputs: number
): {
  labels: string[];
  warnings: string[];
  missingCount: number;
} {
  const filledLabels = [...outputLabels];
  const warnings: string[] = [];
  let missingCount = 0;

  // Fill up to maxOutputs with defaults
  for (let i = outputLabels.length; i < maxOutputs; i++) {
    filledLabels.push(`Output ${String(i + 1).padStart(2, '0')}`);
    missingCount++;
  }

  // Check for empty strings in provided labels
  outputLabels.forEach((label, index) => {
    if (!label || !label.trim()) {
      filledLabels[index] = `Output ${String(index + 1).padStart(2, '0')}`;
      missingCount++;
    }
  });

  if (missingCount > 0) {
    warnings.push(`${missingCount} output label(s) were missing and filled with defaults.`);
  }

  return { labels: filledLabels, warnings, missingCount };
}

/**
 * Route data type for missing routes handler
 */
export interface RouteData {
  input: number;
  output: number;
  label: string;
}

/**
 * Handle missing routes using fill strategies
 */
export function handleMissingRoutes(
  signalRoutes: string[],
  inputLabels: string[],
  outputLabels: string[],
  fillStrategy: 'parallel' | 'specific' | 'skip' = 'parallel',
  specificInput?: number
): {
  routes: RouteData[];
  warnings: string[];
  missingCount: number;
} {
  const routes: RouteData[] = [];
  const warnings: string[] = [];
  let missingCount = 0;

  // Check if Signal/Route column is completely empty
  const hasAnyRoutes = signalRoutes.some(route => route && route.trim());

  if (!hasAnyRoutes) {
    // Apply fill strategy
    if (fillStrategy === 'parallel') {
      // 1-to-1 mapping: Input N → Output N
      const maxRows = Math.max(inputLabels.length, outputLabels.length);
      for (let i = 0; i < maxRows; i++) {
        routes.push({
          input: i + 1,
          output: i + 1,
          label: `${inputLabels[i] || `Input ${String(i + 1).padStart(2, '0')}`} → ${outputLabels[i] || `Output ${String(i + 1).padStart(2, '0')}`}`,
        });
      }
      warnings.push('No routing data found. Using parallel mapping (Input N → Output N).');
    } else if (fillStrategy === 'specific' && specificInput !== undefined) {
      // All outputs → specific input
      const maxOutputs = outputLabels.length || 1;
      for (let i = 0; i < maxOutputs; i++) {
        routes.push({
          input: specificInput,
          output: i + 1,
          label: `Input ${String(specificInput).padStart(2, '0')} → ${outputLabels[i] || `Output ${String(i + 1).padStart(2, '0')}`}`,
        });
      }
      warnings.push(`No routing data found. Using specific input route (all outputs → Input ${specificInput}).`);
    } else {
      // Skip routes, only generate labels
      warnings.push('No routing data found. Only labels will be generated (no routes).');
    }
  } else {
    // Some routes missing - fill with defaults
    signalRoutes.forEach((route, index) => {
      if (!route || !route.trim()) {
        missingCount++;
        // Apply fill strategy for this specific missing route
        if (fillStrategy === 'parallel' && index < inputLabels.length && index < outputLabels.length) {
          routes.push({
            input: index + 1,
            output: index + 1,
            label: `${inputLabels[index] || `Input ${String(index + 1).padStart(2, '0')}`} → ${outputLabels[index] || `Output ${String(index + 1).padStart(2, '0')}`}`,
          });
        } else if (fillStrategy === 'specific' && specificInput !== undefined) {
          routes.push({
            input: specificInput,
            output: index + 1,
            label: `Input ${String(specificInput).padStart(2, '0')} → ${outputLabels[index] || `Output ${String(index + 1).padStart(2, '0')}`}`,
          });
        }
        // If strategy is 'skip', don't add route
      } else {
        // Route exists - parse it (basic parsing, assumes "Input → Output" or similar format)
        // This is a simplified parser - the main parseThreeColumns function does more sophisticated parsing
        const routePattern = /(\d+)\s*[→-]\s*(\d+)/;
        const match = route.match(routePattern);
        if (match) {
          const input = parseInt(match[1], 10);
          const output = parseInt(match[2], 10);
          if (!isNaN(input) && !isNaN(output) && input > 0 && output > 0) {
            routes.push({
              input,
              output,
              label: route,
            });
          }
        }
      }
    });

    if (missingCount > 0) {
      warnings.push(`${missingCount} route(s) were missing and filled using your selected strategy.`);
    }
  }

  return { routes, warnings, missingCount };
}
