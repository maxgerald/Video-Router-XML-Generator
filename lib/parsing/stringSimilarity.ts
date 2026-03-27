/**
 * String similarity calculation utilities
 * Optimized with memoization to cache expensive calculations
 */

// Cache for similarity calculations to avoid recomputation
const similarityCache = new Map<string, number>();

/**
 * Calculate string similarity using Levenshtein distance
 * Cached for performance - same string pairs return cached result
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();
  
  // Exact match
  if (s1 === s2) return 1;
  
  // Empty strings
  if (s1.length === 0 || s2.length === 0) return 0;
  
  // Check cache (use sorted keys for cache key to handle both directions)
  const cacheKey = s1 < s2 ? `${s1}:${s2}` : `${s2}:${s1}`;
  if (similarityCache.has(cacheKey)) {
    return similarityCache.get(cacheKey)!;
  }
  
  // Calculate Levenshtein distance
  const matrix: number[][] = [];
  for (let i = 0; i <= s2.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= s1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= s2.length; i++) {
    for (let j = 1; j <= s1.length; j++) {
      if (s2.charAt(i - 1) === s1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  const distance = matrix[s2.length][s1.length];
  const maxLength = Math.max(s1.length, s2.length);
  const similarity = 1 - (distance / maxLength);
  
  // Cache result (limit cache size to prevent memory issues)
  if (similarityCache.size < 1000) {
    similarityCache.set(cacheKey, similarity);
  }
  
  return similarity;
}

/**
 * Clear similarity cache (useful for memory management)
 */
export function clearSimilarityCache(): void {
  similarityCache.clear();
}

