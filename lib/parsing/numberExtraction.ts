/**
 * Number extraction utilities
 * Optimized with memoization and pre-computed patterns
 */

import { isBroadcastIdentifier } from './broadcastIdentifiers';

// Pre-compiled regex patterns for better performance
const INPUT_OUTPUT_PATTERN = /(?:Input|Output)\s*[:\-]?\s*(\d+)/i;
const PREFIX_PATTERN = /(?:Camera|Port|Channel|Source|Dest|ATEM)\s*[:\-]?\s*(\d+)/i;
const OUTPUT_PATTERN = /Output\s*[:\-]?\s*(\d+)/i;
const ALL_NUMBERS_PATTERN = /\d+/g;

/**
 * Extract number from label (e.g., "Input 01" -> 1, "Camera 1" -> 1, or just "1" -> 1)
 * Prioritizes numbers that appear after "Input" or "Output" keywords
 * Optimized with early returns and pre-compiled regex
 */
export function extractNumber(value: string): number | null {
  if (!value || !value.trim()) return null;
  
  const trimmed = value.trim();
  
  // Priority 1: Look for number after "Input" or "Output" keywords (most reliable)
  // This handles cases like "Talent Green Room BM 2110 Input 1" -> should extract 1, not 2110
  const inputOutputMatch = trimmed.match(INPUT_OUTPUT_PATTERN);
  if (inputOutputMatch) {
    const num = parseInt(inputOutputMatch[1], 10);
    if (!isNaN(num) && num > 0 && !isBroadcastIdentifier(num, trimmed)) {
      return num;
    }
  }
  
  // Priority 2: Look for number after other common prefixes (Camera, Port, Channel, etc.)
  const prefixMatch = trimmed.match(PREFIX_PATTERN);
  if (prefixMatch) {
    const num = parseInt(prefixMatch[1], 10);
    if (!isNaN(num) && num > 0 && !isBroadcastIdentifier(num, trimmed)) {
      return num;
    }
  }
  
  // Priority 3: If no prefix match, try to find all numbers
  const allNumbers = trimmed.match(ALL_NUMBERS_PATTERN);
  if (allNumbers && allNumbers.length > 0) {
    // If there's only one number, use it (unless it's a broadcast identifier)
    if (allNumbers.length === 1) {
      const num = parseInt(allNumbers[0], 10);
      if (!isNaN(num) && num > 0 && !isBroadcastIdentifier(num, trimmed)) {
        return num;
      }
    } else {
      // Multiple numbers found - filter out obviously wrong ones
      const numbers = allNumbers.map(n => parseInt(n, 10)).filter(n => !isNaN(n) && n > 0);
      
      // Filter out broadcast identifiers
      const filteredNumbers = numbers.filter(n => !isBroadcastIdentifier(n, trimmed));
      
      // Filter out numbers that are likely model numbers or identifiers (> 1000)
      // unless they're the only reasonable option
      const reasonableNumbers = filteredNumbers.filter(n => n <= 1000);
      
      if (reasonableNumbers.length > 0) {
        // Use the last reasonable number (often the port number at the end)
        return reasonableNumbers[reasonableNumbers.length - 1];
      } else if (filteredNumbers.length > 0) {
        // All reasonable numbers were filtered, but we have some filtered numbers
        // Use the smallest one
        return Math.min(...filteredNumbers);
      } else {
        // All numbers were broadcast identifiers or invalid
        return null;
      }
    }
  }
  
  return null;
}

/**
 * Extract output number from output label
 * Only extracts numbers that appear after "Output" keyword
 * This prevents extracting numbers from device names like "MONITOR 1" or "INPUT 5"
 */
export function extractOutputNumber(outputLabel: string, context: string): number | null {
  const outputTrimmed = outputLabel.trim();
  
  // Only look for number after "Output" keyword (most reliable for output labels)
  // Examples: "OUTPUT 03" -> 3, "Output 5" -> 5
  const outputMatch = outputTrimmed.match(OUTPUT_PATTERN);
  if (outputMatch) {
    const num = parseInt(outputMatch[1], 10);
    if (!isNaN(num) && num > 0 && !isBroadcastIdentifier(num, context)) {
      return num;
    }
  }
  
  return null;
}

