/**
 * Broadcast identifier filtering utilities
 * Prevents extraction of broadcast standards (SMPTE 2110, SDI standards, etc.) as port numbers
 */

// Common broadcast identifiers that should be ignored when extracting port numbers
export const BROADCAST_IDENTIFIERS = new Set([
  // SMPTE standards
  1394, 2110, 2022, 2059, 259, 292, 424,
  // SDI standards (written as numbers)
  12, 6, 3,  // 12G-SDI, 6G-SDI, 3G-SDI
  // Common broadcast equipment model numbers
  40, 80, 120,  // Common Videohub sizes
  // Other common identifiers
  1080, 720, 2160,  // Video resolutions (1080p, 720p, 4K)
  59, 60, 50, 30, 25, 24,  // Frame rates
]);

/**
 * Check if a number is a known broadcast identifier
 * Optimized with early returns and cached checks
 */
export function isBroadcastIdentifier(num: number, context: string): boolean {
  if (!BROADCAST_IDENTIFIERS.has(num)) {
    return false;
  }
  
  const upperContext = context.toUpperCase();
  
  // Always filter out SMPTE standards (2110, 1394, etc.) - these are never port numbers
  if ([2110, 1394, 2022, 2059, 259, 292, 424].includes(num)) {
    return true;
  }
  
  // Check for SDI standards (12G, 6G, 3G) - only filter if followed by "G"
  if ([12, 6, 3].includes(num)) {
    // If followed by "G" or part of "12G", "6G", "3G", it's an SDI standard
    const numIndex = context.indexOf(num.toString());
    if (numIndex >= 0) {
      const afterNum = context.substring(numIndex + num.toString().length).trim();
      if (afterNum.startsWith('G') || afterNum.startsWith('-G') || afterNum.startsWith(' G') ||
          afterNum.startsWith('G-') || afterNum.startsWith('G ')) {
        return true;
      }
    }
    // If it appears after "Input" or "Output", it's likely a port number, not an SDI standard
    if (upperContext.includes('INPUT ' + num) || upperContext.includes('OUTPUT ' + num)) {
      return false;
    }
  }
  
  // Check for video resolutions (1080, 720, 2160) - only filter if in resolution context
  if ([1080, 720, 2160].includes(num)) {
    if (upperContext.includes('P') || upperContext.includes('I') || 
        upperContext.includes('RESOLUTION') || upperContext.includes('RES') ||
        upperContext.includes('HD') || upperContext.includes('4K') || upperContext.includes('UHD')) {
      return true;
    }
    // If it appears after "Input" or "Output", it's likely a port number
    if (upperContext.includes('INPUT ' + num) || upperContext.includes('OUTPUT ' + num)) {
      return false;
    }
  }
  
  // Check for frame rates (59, 60, 50, 30, 25, 24) - only filter if in frame rate context
  if ([59, 60, 50, 30, 25, 24].includes(num)) {
    if (upperContext.includes('FPS') || upperContext.includes('FRAME') ||
        upperContext.includes('HZ') || upperContext.includes('HERTZ')) {
      return true;
    }
    // If it appears after "Input" or "Output", it's likely a port number
    if (upperContext.includes('INPUT ' + num) || upperContext.includes('OUTPUT ' + num)) {
      return false;
    }
  }
  
  // For Videohub sizes (40, 80, 120) - these could be port numbers, so be more careful
  // Only filter if it's clearly in a model/size context, not after "Input" or "Output"
  if ([40, 80, 120].includes(num)) {
    // If it appears after "Input" or "Output", it's definitely a port number
    if (upperContext.includes('INPUT ' + num) || upperContext.includes('OUTPUT ' + num) ||
        upperContext.includes('INPUT ' + num + ' ') || upperContext.includes('OUTPUT ' + num + ' ')) {
      return false;
    }
    // Only filter if it's clearly a model reference (e.g., "40x40", "80x80", "120x120")
    if (upperContext.includes(num + 'X' + num) || upperContext.includes(num + ' X ' + num) ||
        upperContext.includes('VIDEOHUB ' + num) || upperContext.includes('HUB ' + num)) {
      return true;
    }
    // Default: don't filter - these could be valid port numbers
    return false;
  }
  
  // For other identifiers in the list, default to filtering
  return true;
}

