import {
  applyVideohubTextTransformations,
  removeDoubleLettersFromText,
  removeVowelsFromText,
  separateWordsWithHyphensFromText,
  transformWithDefaults,
  withPrependedPortIndex,
} from '@/lib/labelTextTransforms';

const base = () =>
  ({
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
  }) as const;

describe('labelTextTransforms (E7 / T7.01)', () => {
  describe('primitive helpers', () => {
    it('removeDoubleLettersFromText collapses adjacent same letters (case-insensitive)', () => {
      expect(removeDoubleLettersFromText('bookkeeper')).toBe('bokeper');
      expect(removeDoubleLettersFromText('AaBb')).toBe('AB');
    });

    it('removeVowelsFromText strips AEIOU', () => {
      expect(removeVowelsFromText('Camera One')).toBe('Cmr n');
    });

    it('separateWordsWithHyphensFromText replaces spaces with single hyphens', () => {
      expect(separateWordsWithHyphensFromText('foo  bar')).toBe('foo-bar');
    });
  });

  describe('applyVideohubTextTransformations', () => {
    it('returns empty / unchanged when no options', () => {
      expect(applyVideohubTextTransformations('', base())).toBe('');
      expect(applyVideohubTextTransformations('  Input 01  ', base())).toBe('  Input 01  ');
    });

    it('uppercaseStandardize only', () => {
      expect(
        applyVideohubTextTransformations('sdI Input 1', { ...base(), uppercaseStandardize: true })
      ).toBe('SDI INPUT 1');
    });

    it('truncateToMaxLength to 32 chars', () => {
      const long = 'A'.repeat(40);
      expect(
        applyVideohubTextTransformations(long, { ...base(), truncateToMaxLength: true })
      ).toBe('A'.repeat(32));
    });

    it('truncateToSpecificLength wins over max length', () => {
      const s = 'abcdefghijklmnop';
      expect(
        applyVideohubTextTransformations(s, {
          ...base(),
          truncateToMaxLength: true,
          truncateToSpecificLength: true,
          specificTruncateLength: '5',
        })
      ).toBe('abcde');
    });

    it('shortenLabels chain: double letters + hyphens + strip spaces + vowels', () => {
      expect(
        applyVideohubTextTransformations('Good  Morning', {
          ...base(),
          shortenLabels: true,
          removeDoubleLetters: true,
          separateWordsWithHyphens: true,
          removeSpaces: true,
          removeVowels: true,
        })
      ).toBe('Gd-Mrnng');
    });

    it('whitelist protects phrase while vowels removed elsewhere', () => {
      expect(
        applyVideohubTextTransformations('GO ATEM studio', {
          ...base(),
          whitelistWords: 'GO ATEM',
          shortenLabels: true,
          removeVowels: true,
        })
      ).toBe('GO ATEM std');
    });

    it('whitelist protects single word', () => {
      expect(
        applyVideohubTextTransformations('ATEM and camera', {
          ...base(),
          whitelistWords: 'ATEM',
          shortenLabels: true,
          removeVowels: true,
        })
      ).toBe('ATEM nd cmr');
    });
  });

  describe('transformWithDefaults', () => {
    it('merges partial options', () => {
      expect(transformWithDefaults('hello', { uppercaseStandardize: true })).toBe('HELLO');
    });
  });

  describe('withPrependedPortIndex', () => {
    it('prefixes 1-based port when enabled', () => {
      expect(withPrependedPortIndex('Cam1', 0, true, true)).toBe('1 Cam1');
      expect(withPrependedPortIndex('Cam1', 9, true, true)).toBe('10 Cam1');
    });

    it('no prefix when parent or column flag off', () => {
      expect(withPrependedPortIndex('Cam1', 0, false, true)).toBe('Cam1');
      expect(withPrependedPortIndex('Cam1', 0, true, false)).toBe('Cam1');
    });
  });
});
