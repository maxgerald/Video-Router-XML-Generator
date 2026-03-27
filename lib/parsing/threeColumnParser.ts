/**
 * Three-column parsing utilities
 * Optimized version with pre-computed maps and efficient string matching
 */

import { extractNumber, extractOutputNumber } from './numberExtraction';
import { calculateSimilarity } from './stringSimilarity';

// Pre-compiled header patterns for better performance
const HEADER_PATTERNS = [
  /^SIGNAL\/?SOURCE$/i,
  /^DESTINATION$/i,
  /^INPUT\s+LABEL$/i,
  /^OUTPUT\s+LABEL$/i,
  /^SIGNAL\/?ROUTE$/i,
  /^ROUTE$/i,
  /^LABEL$/i
];

export interface ParsedRoute {
  input: number;
  output: number;
  label: string;
  originalRow: number;
  isCustom: boolean;
}

export interface UnmatchedRoute {
  signalRoute: string;
  outputLabel: string;
  originalRow: number;
  closestMatches: Array<{ label: string; similarity: number }>;
}

export interface ParseResult {
  routes: ParsedRoute[];
  unmatchedRoutes: UnmatchedRoute[];
}

/**
 * Check if a text row is a header row
 * Optimized with pre-compiled patterns
 */
function isHeaderRow(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  
  const upper = trimmed.toUpperCase();
  
  // Only match if it's ALL CAPS and matches specific header patterns
  if (upper !== trimmed) return false;
  
  // Check if it matches a header pattern
  if (HEADER_PATTERNS.some(pattern => pattern.test(trimmed))) {
    return true;
  }
  
  // Also check for header-like phrases
  if (trimmed.includes('SIGNAL') && trimmed.includes('SOURCE')) return true;
  if (trimmed.includes('INPUT') && trimmed.includes('LABEL')) return true;
  if (trimmed.includes('OUTPUT') && trimmed.includes('LABEL')) return true;
  
  return false;
}

/**
 * Build optimized input label to number mapping
 * Pre-computes normalized variations for faster lookup
 */
function buildInputLabelMap(
  inputLabels: string[],
  maxRows: number
): Map<string, number> {
  const inputLabelToNumber = new Map<string, number>();
  let inputSequenceCount = 0;
  
  for (let i = 0; i < maxRows; i++) {
    const inputLabel = inputLabels[i]?.trim() || '';
    if (!inputLabel || isHeaderRow(inputLabel)) continue;
    
    // Try to extract number from input label
    let inputNum = extractNumber(inputLabel);
    
    // If no number found, use sequential numbering based on position
    if (!inputNum) {
      inputSequenceCount++;
      inputNum = inputSequenceCount;
    }
    
    if (inputNum) {
      // Map the input label (normalized) to its number
      // Store multiple variations for better matching
      const normalizedLabel = inputLabel.toUpperCase().trim();
      inputLabelToNumber.set(normalizedLabel, inputNum);
      inputLabelToNumber.set(inputLabel.trim(), inputNum); // Original case
      
      // Also map without extra spaces
      const compactLabel = inputLabel.replace(/\s+/g, ' ').trim().toUpperCase();
      if (compactLabel !== normalizedLabel) {
        inputLabelToNumber.set(compactLabel, inputNum);
      }
    }
  }
  
  return inputLabelToNumber;
}

/**
 * Match signal route to input label using optimized lookup
 * Uses pre-computed map for O(1) lookups instead of O(n) iterations
 */
function matchSignalToInput(
  signalRoute: string,
  inputLabelToNumber: Map<string, number>
): { inputNum: number | null; matchedViaLabel: boolean } {
  const normalizedSignal = signalRoute.toUpperCase().trim();
  
  // Try exact match first (O(1) lookup)
  if (inputLabelToNumber.has(normalizedSignal)) {
    return {
      inputNum: inputLabelToNumber.get(normalizedSignal)!,
      matchedViaLabel: true
    };
  }
  
  // Try partial match (Array.from keeps ES5 tsconfig target compatible)
  for (const [label, num] of Array.from(inputLabelToNumber.entries())) {
    if (label.includes(normalizedSignal) || normalizedSignal.includes(label)) {
      return { inputNum: num, matchedViaLabel: true };
    }
  }
  
  // Fallback: extract number directly
  const extractedNum = extractNumber(signalRoute);
  return {
    inputNum: extractedNum,
    matchedViaLabel: false
  };
}

/**
 * Parse three columns into routes
 * Optimized version with pre-computed maps and efficient string matching
 */
export function parseThreeColumns(
  inputLabels: string[],
  outputLabels: string[],
  signalRoutes: string[]
): ParseResult {
  const routes: ParsedRoute[] = [];
  const unmatchedRoutes: UnmatchedRoute[] = [];
  
  const maxRows = Math.max(inputLabels.length, outputLabels.length, signalRoutes.length);
  
  // Check if Signal/Route column is empty (no data)
  const hasSignalRouteData = signalRoutes.some(route => {
    const trimmed = route?.trim() || '';
    return trimmed && !isHeaderRow(trimmed);
  });
  
  // If no Signal/Route data, create strict index-based 1-to-1 mapping
  if (!hasSignalRouteData) {
    const isDefault = (value: string, index: number, column: 'input' | 'output'): boolean => {
      const expected = column === 'input'
        ? `Input ${String(index + 1).padStart(2, '0')}`
        : `Output ${String(index + 1).padStart(2, '0')}`;
      return value === expected;
    };

    const hasRealInputLabels = inputLabels.some((v, idx) => {
      const t = (v || '').trim();
      if (!t) return false;
      if (isHeaderRow(t)) return false;
      return !isDefault(t, idx, 'input');
    });
    
    const hasRealOutputLabels = outputLabels.some((v, idx) => {
      const t = (v || '').trim();
      if (!t) return false;
      if (isHeaderRow(t)) return false;
      return !isDefault(t, idx, 'output');
    });

    if (!hasRealInputLabels || !hasRealOutputLabels) {
      return { routes, unmatchedRoutes };
    }

    const total = Math.min(inputLabels.length, outputLabels.length);
    for (let i = 0; i < total; i++) {
      const inputLabel = (inputLabels[i] || '').trim();
      const outputLabel = (outputLabels[i] || '').trim();
      if (isHeaderRow(inputLabel) || isHeaderRow(outputLabel)) continue;
      
      routes.push({
        input: i + 1,
        output: i + 1,
        label: inputLabel || `Input ${String(i + 1).padStart(2, '0')}`,
        originalRow: i + 1,
        isCustom: false
      });
    }
    return { routes, unmatchedRoutes };
  }
  
  // Build optimized input label to number mapping (pre-computed)
  const inputLabelToNumber = buildInputLabelMap(inputLabels, maxRows);
  
  // Pre-compute all input labels for similarity matching (only once)
  const allInputLabels: string[] = [];
  for (let j = 0; j < inputLabels.length; j++) {
    const il = inputLabels[j]?.trim() || '';
    if (il && !isHeaderRow(il)) {
      allInputLabels.push(il);
    }
  }
  
  // Second pass: Process each row to create routes
  for (let i = 0; i < maxRows; i++) {
    const signalRoute = signalRoutes[i]?.trim() || '';
    const outputLabel = outputLabels[i]?.trim() || '';
    const inputLabel = inputLabels[i]?.trim() || '';
    
    // Skip header rows
    if (isHeaderRow(signalRoute) || isHeaderRow(outputLabel) || isHeaderRow(inputLabel)) {
      continue;
    }
    
    // If Signal/Route is empty but we have Input and/or Output labels, create 1-to-1 route
    if (!signalRoute && (inputLabel || outputLabel)) {
      const rowNum = i + 1;
      routes.push({
        input: rowNum,
        output: rowNum,
        label: inputLabel || outputLabel || `Input ${String(rowNum).padStart(2, '0')}`,
        originalRow: rowNum,
        isCustom: false
      });
      continue;
    }
    
    // For custom routes, we need Signal/Route and Output label
    if (signalRoute && !outputLabel) continue;
    if (!signalRoute) continue;
    
    // Match signal route to input label (optimized)
    const { inputNum: matchedInputNum, matchedViaLabel } = matchSignalToInput(
      signalRoute,
      inputLabelToNumber
    );
    
    let inputNum = matchedInputNum;
    const isCustomRoute = matchedViaLabel;
    
    // Extract output number from output label
    let outputNum = extractOutputNumber(outputLabel, outputLabel);
    
    // If no number found after "Output" keyword, use the row position
    if (!outputNum) {
      outputNum = i + 1;
    }
    
    // Track unmatched routes
    if (!matchedViaLabel && signalRoute) {
      // Find closest matches from input labels for suggestions
      const similarities = allInputLabels.map(label => ({
        label,
        similarity: calculateSimilarity(signalRoute, label)
      })).sort((a, b) => b.similarity - a.similarity).slice(0, 3);
      
      unmatchedRoutes.push({
        signalRoute,
        outputLabel,
        originalRow: i + 1,
        closestMatches: similarities.filter(s => s.similarity > 0.1)
      });
      
      // Still create a route with fallback
      if (!inputNum) {
        inputNum = outputNum;
      }
    }
    
    // If we can't find an input number, fall back to 1-to-1 route
    if (!inputNum) {
      inputNum = outputNum;
    }
    
    routes.push({
      input: inputNum,
      output: outputNum,
      label: signalRoute,
      originalRow: i + 1,
      isCustom: isCustomRoute && matchedViaLabel
    });
  }
  
  return { routes, unmatchedRoutes };
}

