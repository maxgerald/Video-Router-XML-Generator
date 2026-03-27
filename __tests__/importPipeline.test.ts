import { suggestColumnMapping } from '@/lib/parseCsv';
import { userMessageForParseResponse, userMessageForImportNetworkError } from '@/lib/parseApiClient';
import { convertGoogleSheetsToCsvUrl, isGoogleSheetsUrl } from '@/lib/importFromUrl';

describe('suggestColumnMapping (E4 / T4.11)', () => {
  it('detects broadcast-style headers', () => {
    const m = suggestColumnMapping(['Camera 1', 'PGM', 'Signal/Route']);
    expect(m.input).toBe('Camera 1');
    expect(m.output).toBe('PGM');
    expect(m.label).toBeDefined();
  });

  it('detects videohub / route wording', () => {
    const m = suggestColumnMapping(['Source', 'Dest', 'Videohub crosspoint']);
    expect(m.label?.toLowerCase()).toContain('videohub');
  });
});

describe('parseApiClient (E4 / T4.03)', () => {
  it('maps 400 file size to friendly text', () => {
    const msg = userMessageForParseResponse(400, {
      error: 'File too large. Maximum size is 10MB',
      code: 'FILE_TOO_LARGE',
    });
    expect(msg.toLowerCase()).toMatch(/10|limit|large/);
  });

  it('maps 500 to generic retry guidance', () => {
    const msg = userMessageForParseResponse(500, { error: 'Internal server error', code: 'INTERNAL' });
    expect(msg.toLowerCase()).toMatch(/server|try again|csv/);
  });
});

describe('Google Sheets URL helpers (E4 / T4.12)', () => {
  it('recognizes standard spreadsheet URLs', () => {
    expect(
      isGoogleSheetsUrl('https://docs.google.com/spreadsheets/d/abc123/edit#gid=5')
    ).toBe(true);
  });

  it('builds CSV export URL with gid from hash', () => {
    const u = convertGoogleSheetsToCsvUrl(
      'https://docs.google.com/spreadsheets/d/abc123/edit#gid=7'
    );
    expect(u).toContain('/spreadsheets/d/abc123/export?format=csv');
    expect(u).toContain('gid=7');
  });

  it('reads gid from query string', () => {
    const u = convertGoogleSheetsToCsvUrl(
      'https://docs.google.com/spreadsheets/d/xyz/edit?gid=12&usp=sharing'
    );
    expect(u).toContain('gid=12');
  });
});

describe('userMessageForImportNetworkError (E4 / T4.13)', () => {
  it('handles timeout-style errors', () => {
    const e = new Error('The user aborted a request.');
    e.name = 'AbortError';
    const msg = userMessageForImportNetworkError(e);
    expect(msg.toLowerCase()).toMatch(/timeout|30/);
  });
});
