/**
 * Pure label text transformations for export / preview (Videohub modifications panel).
 * Used by the home workspace hook and covered by golden tests (E7 / T7.01).
 */

export type VideohubLabelTransformOptions = {
  whitelistWords: string;
  shortenLabels: boolean;
  removeDoubleLetters: boolean;
  separateWordsWithHyphens: boolean;
  removeSpaces: boolean;
  removeVowels: boolean;
  uppercaseStandardize: boolean;
  truncateToSpecificLength: boolean;
  specificTruncateLength: string;
  truncateToMaxLength: boolean;
};

export function removeDoubleLettersFromText(text: string): string {
  if (!text) return text;
  let result = '';
  for (let i = 0; i < text.length; i++) {
    if (i === 0 || text[i].toLowerCase() !== text[i - 1].toLowerCase()) {
      result += text[i];
    }
  }
  return result;
}

export function removeVowelsFromText(text: string): string {
  if (!text) return text;
  return text.replace(/[aeiouAEIOU]/g, '');
}

export function separateWordsWithHyphensFromText(text: string): string {
  if (!text) return text;
  return text
    .replace(/\s+/g, ' ')
    .replace(/-\s+/g, '-')
    .replace(/\s+-/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Apply whitelist → shorten chain → uppercase → restore whitelist → truncate.
 */
export function applyVideohubTextTransformations(
  text: string,
  o: VideohubLabelTransformOptions
): string {
  if (!text) return text;
  let result = text;

  const protectedTerms: string[] = o.whitelistWords
    .split(',')
    .map((term) => term.trim())
    .filter((term) => term.length > 0);

  const placeholderMap = new Map<string, string>();
  let placeholderCounter = 0;

  if (protectedTerms.length > 0) {
    const sortedTerms = [...protectedTerms].sort((a, b) => b.length - a.length);

    for (const term of sortedTerms) {
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      if (term.includes(' ')) {
        const trimmedTerm = term.trim();
        const words = trimmedTerm.split(/\s+/);
        if (words.length > 0) {
          const escapedWords = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          const phrasePattern = escapedWords.join('\\s+');
          const phraseRegex = new RegExp(`\\b${phrasePattern}\\b`, 'gi');
          result = result.replace(phraseRegex, (match) => {
            const matchTrimmed = match.trim();
            if (matchTrimmed.toLowerCase() === trimmedTerm.toLowerCase()) {
              const placeholder = `[W${placeholderCounter}]`;
              placeholderMap.set(placeholder, matchTrimmed);
              placeholderCounter++;
              return placeholder;
            }
            return match;
          });
        }
      } else {
        const wordRegex = new RegExp(`\\b${escapedTerm}\\b`, 'gi');
        result = result.replace(wordRegex, (match) => {
          const placeholder = `[W${placeholderCounter}]`;
          placeholderMap.set(placeholder, match);
          placeholderCounter++;
          return placeholder;
        });
      }
    }
  }

  if (o.shortenLabels) {
    if (o.removeDoubleLetters) {
      result = removeDoubleLettersFromText(result);
    }
    if (o.separateWordsWithHyphens) {
      result = separateWordsWithHyphensFromText(result);
    }
    if (o.removeSpaces) {
      result = result.replace(/\s+/g, '');
    }
    if (o.removeVowels) {
      result = removeVowelsFromText(result);
    }
  }

  if (o.uppercaseStandardize) {
    result = result.toUpperCase();
  }

  if (placeholderMap.size > 0) {
    const entries = Array.from(placeholderMap.entries());
    entries.sort((a, b) => {
      const numA = parseInt(a[0].match(/\d+/)?.[0] || '0', 10);
      const numB = parseInt(b[0].match(/\d+/)?.[0] || '0', 10);
      return numB - numA;
    });
    entries.forEach((entry) => {
      const [placeholder, original] = entry;
      const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const placeholderRegex = new RegExp(escapedPlaceholder, 'g');
      result = result.replace(placeholderRegex, original);
    });

    const placeholderPattern = /\[W\d+\]/g;
    const remainingPlaceholders = result.match(placeholderPattern);
    if (remainingPlaceholders && remainingPlaceholders.length > 0) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('Placeholders detected in final output - attempting recovery', remainingPlaceholders);
      }
      entries.forEach((entry) => {
        const [placeholder, original] = entry;
        const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        result = result.replace(new RegExp(escapedPlaceholder, 'g'), original);
      });
    }
  }

  if (o.truncateToSpecificLength && o.specificTruncateLength) {
    const maxLen = parseInt(o.specificTruncateLength, 10);
    if (!isNaN(maxLen) && maxLen > 0) {
      result = result.substring(0, maxLen);
    }
  } else if (o.truncateToMaxLength) {
    result = result.substring(0, 32);
  }

  return result;
}

const defaultTransformOpts = (): VideohubLabelTransformOptions => ({
  whitelistWords: '',
  shortenLabels: false,
  removeDoubleLetters: false,
  separateWordsWithHyphens: false,
  removeSpaces: false,
  removeVowels: false,
  uppercaseStandardize: false,
  truncateToSpecificLength: false,
  specificTruncateLength: '32',
  truncateToMaxLength: false,
});

/** Prefix `"N "` when parent + column prepend is enabled (row index 0-based). */
export function withPrependedPortIndex(
  transformed: string,
  rowIndex: number,
  prependPortNumber: boolean,
  prependForThisColumn: boolean
): string {
  if (!prependPortNumber || !prependForThisColumn) return transformed;
  const portNum = rowIndex + 1;
  return `${portNum} ` + transformed;
}

/** For tests: merge partial options over defaults. */
export function transformWithDefaults(
  text: string,
  partial: Partial<VideohubLabelTransformOptions>
): string {
  return applyVideohubTextTransformations(text, { ...defaultTransformOpts(), ...partial });
}
