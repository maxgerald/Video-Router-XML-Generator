import Papa from 'papaparse';

/**
 * Parse CSV data from a string or file
 */
export interface ParsedCsvResult {
  headers: string[];
  rows: Array<Record<string, string>>;
  errors: string[];
}

export function parseCsv(csvData: string): ParsedCsvResult {
  const result: ParsedCsvResult = {
    headers: [],
    rows: [],
    errors: []
  };

  try {
    // First, try to detect the best parsing configuration
    const lines = csvData.split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      result.errors.push('No data found in CSV file');
      return result;
    }

    // Detect delimiter by analyzing the first few lines
    const delimiters = [',', ';', '\t', '|'];
    let bestDelimiter = ',';
    let maxColumns = 0;

    for (const delimiter of delimiters) {
      const firstLineColumns = lines[0].split(delimiter).length;
      if (firstLineColumns > maxColumns) {
        maxColumns = firstLineColumns;
        bestDelimiter = delimiter;
      }
    }

    // Parse with detected configuration using callback
    (Papa as any).parse(csvData, {
      header: true,
      skipEmptyLines: true,
      trimHeaders: true,
      delimiter: bestDelimiter,
      transformHeader: (header: string) => {
        // Clean up headers
        const cleaned = header.trim();
        return cleaned || 'Unnamed_Column';
      },
      transform: (value: any) => {
        // Clean up values
        return String(value || '').trim();
      },
      complete: (parseResult: any) => {
        if (parseResult.data && Array.isArray(parseResult.data)) {
          // Get headers from the parsed result
          result.headers = Object.keys(parseResult.data[0] || {});
          
          // Process rows and filter out empty ones
          result.rows = parseResult.data
            .map((row: any) => {
              const processedRow: Record<string, string> = {};
              result.headers.forEach(header => {
                processedRow[header] = String(row[header] || '').trim();
              });
              return processedRow;
            })
            .filter((row: Record<string, string>) => {
              // Filter out completely empty rows
              return Object.values(row).some(value => value !== '');
            });
        }
        
        // Collect parsing errors
        if (parseResult.errors && parseResult.errors.length > 0) {
          result.errors = parseResult.errors.map((error: any) => 
            `Row ${error.row}: ${error.message}`
          );
        }
      }
    });

    // Add parsing statistics
    if (result.rows.length === 0) {
      result.errors.push('No data rows found after processing');
    } else {
      console.log(`Parsed ${result.rows.length} rows with ${result.headers.length} columns using delimiter: ${bestDelimiter}`);
    }

  } catch (error) {
    result.errors.push(`Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return result;
}

/**
 * Clean and normalize CSV headers for better mapping suggestions
 */
export function normalizeHeaders(headers: string[]): string[] {
  return headers.map(header => 
    header
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
  );
}

/**
 * Suggest column mapping based on header names
 */
export function suggestColumnMapping(headers: string[]): {
  input?: string;
  output?: string;
  label?: string;
} {
  const normalizedHeaders = normalizeHeaders(headers);
  const mapping: { input?: string; output?: string; label?: string } = {};

  const inputPatternsPrimary = [
    'port in',
    'input',
    'in',
    'src',
    'source',
    'port_in',
    'portin',
  ];
  const inputPatternsCamera = ['camera', 'cam'];
  const matchInput = (patterns: string[]) => {
    for (const header of headers) {
      const normalized = header.toLowerCase().trim();
      if (patterns.some(pattern => normalized.includes(pattern))) {
        mapping.input = header;
        return;
      }
    }
  };
  matchInput(inputPatternsPrimary);
  if (!mapping.input) {
    matchInput(inputPatternsCamera);
  }

  // Look for output column patterns
  const outputPatterns = [
    'output',
    'out',
    'dest',
    'destination',
    'port_out',
    'portout',
    'pgm',
    'pvw',
    'program',
    'preview',
    'multiview',
  ];
  for (const header of headers) {
    const normalized = header.toLowerCase().trim();
    if (outputPatterns.some(pattern => normalized.includes(pattern))) {
      mapping.output = header;
      break;
    }
  }

  // Look for label column patterns
  const labelPatterns = [
    'label',
    'name',
    'title',
    'description',
    'desc',
    'signal',
    'route',
    'routing',
    'videohub',
    'crosspoint',
  ];
  for (const header of headers) {
    const normalized = header.toLowerCase().trim();
    if (labelPatterns.some(pattern => normalized.includes(pattern))) {
      mapping.label = header;
      break;
    }
  }

  return mapping;
}
