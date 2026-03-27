/**
 * Simple table parser for pasted data
 * Supports both 3-column format and full table arrays with auto-detection
 */

export interface ParsedTableData {
  headers: string[];
  rows: Array<Record<string, string>>;
  detectedMapping: {
    input: string;
    output: string;
    label?: string;
  };
}

/**
 * Detect delimiter from text (tab, comma, semicolon, pipe)
 */
function detectDelimiter(text: string): string {
  // Prefer tabs (common from spreadsheet pastes)
  if (text.includes('\t')) return '\t';
  
  // Count occurrences of common delimiters
  const delimiters = [',', ';', '|'];
  const counts = delimiters.map(d => ({
    delimiter: d,
    count: (text.match(new RegExp(`\\${d}`, 'g')) || []).length
  }));
  
  // Sort by count and return most common
  counts.sort((a, b) => b.count - a.count);
  return counts[0].count > 0 ? counts[0].delimiter : '\t';
}

/**
 * Normalize column header names for matching
 */
function normalizeHeader(header: string): string {
  return header.trim().toLowerCase();
}

/**
 * Score a column header for how likely it is to be Input, Output, or Label
 */
function scoreColumnType(header: string, columnIndex: number, sampleValues: string[]): {
  inputScore: number;
  outputScore: number;
  labelScore: number;
} {
  const normalized = normalizeHeader(header);
  let inputScore = 0;
  let outputScore = 0;
  let labelScore = 0;
  
  // Keyword matching for headers
  const inputKeywords = ['input', 'in', 'src', 'source', 'port_in', 'portin', 'input#', 'input #'];
  const outputKeywords = ['output', 'out', 'dest', 'destination', 'port_out', 'portout', 'output#', 'output #'];
  const labelKeywords = ['label', 'name', 'title', 'description', 'desc', 'device', 'signal'];
  
  inputKeywords.forEach(keyword => {
    if (normalized.includes(keyword)) inputScore += 10;
  });
  
  outputKeywords.forEach(keyword => {
    if (normalized.includes(keyword)) outputScore += 10;
  });
  
  labelKeywords.forEach(keyword => {
    if (normalized.includes(keyword)) labelScore += 10;
  });
  
  // Data pattern analysis
  const numericValues = sampleValues.filter(v => {
    const num = parseInt(v.trim(), 10);
    return !isNaN(num) && num > 0;
  });
  
  const numericRatio = numericValues.length / Math.max(sampleValues.length, 1);
  
  // If mostly numeric and small numbers (likely ports), boost input/output scores
  if (numericRatio > 0.7) {
    const avgValue = numericValues.length > 0
      ? numericValues.reduce((sum, v) => sum + parseInt(v.trim(), 10), 0) / numericValues.length
      : 0;
    
    // Port numbers are typically 1-120, labels are usually longer text
    if (avgValue > 0 && avgValue <= 120) {
      // Left columns more likely to be input, right columns more likely to be output
      // But this is weak, so only small boost
      if (columnIndex < 2) {
        inputScore += 2;
      } else {
        outputScore += 2;
      }
    }
  } else {
    // Non-numeric data is more likely to be labels
    labelScore += 5;
  }
  
  // Position-based scoring (weak)
  // First column often input, second often output, middle columns often labels
  if (columnIndex === 0) inputScore += 1;
  if (columnIndex === 1) outputScore += 1;
  if (columnIndex > 1) labelScore += 1;
  
  return { inputScore, outputScore, labelScore };
}

/**
 * Auto-detect which columns are Input, Output, and Label
 */
function detectColumnMapping(
  headers: string[],
  rows: Array<Record<string, string>>
): { input: string; output: string; label?: string } {
  if (headers.length === 0) {
    throw new Error('No headers found');
  }
  
  // If exactly 3 columns, assume simple format: Label, Input, Output (or variations)
  if (headers.length === 3) {
    // Get sample values for each column
    const samples = headers.map(header => 
      rows.slice(0, Math.min(10, rows.length)).map(row => row[header] || '').filter(v => v.trim())
    );
    
    const scores = headers.map((header, idx) => ({
      header,
      ...scoreColumnType(header, idx, samples[idx])
    }));
    
    // Find best matches (ensure input and output are different)
    const inputCol = scores.reduce((best, curr) => 
      curr.inputScore > best.inputScore ? curr : best
    );
    let outputCol = scores
      .filter(s => s.header !== inputCol.header)
      .reduce((best, curr) => curr.outputScore > best.outputScore ? curr : best, scores[0]);
    
    // If output score is too low, try finding the next best input candidate
    if (outputCol.outputScore < 5 && inputCol.inputScore > outputCol.inputScore) {
      // Maybe the "input" column is actually the output, swap them
      const temp = inputCol;
      const remaining = scores.filter(s => s.header !== temp.header);
      if (remaining.length > 0) {
        const altInput = remaining.reduce((best, curr) => 
          curr.inputScore > best.inputScore ? curr : best
        );
        if (altInput.inputScore > 5) {
          outputCol = temp;
          return {
            input: altInput.header,
            output: outputCol.header,
            label: scores.find(s => s.header !== altInput.header && s.header !== outputCol.header)?.header
          };
        }
      }
    }
    
    const labelCol = scores.find(s => 
      s.header !== inputCol.header && s.header !== outputCol.header
    ) || scores[0];
    
    return {
      input: inputCol.header,
      output: outputCol.header,
      label: labelCol.header !== inputCol.header && labelCol.header !== outputCol.header
        ? labelCol.header
        : undefined
    };
  }
  
  // For full tables, score all columns
  const samples = headers.map(header => 
    rows.slice(0, Math.min(10, rows.length)).map(row => row[header] || '').filter(v => v.trim())
  );
  
  const scores = headers.map((header, idx) => ({
    header,
    ...scoreColumnType(header, idx, samples[idx])
  }));
  
  // Find best matches (can't be the same column)
  let inputCol = scores.reduce((best, curr) => 
    curr.inputScore > best.inputScore ? curr : best
  );
  let outputCol = scores.reduce((best, curr) => 
    curr.outputScore > best.outputScore && curr.header !== inputCol.header ? curr : best
  );
  
  // If output is same as input, find next best
  if (outputCol.header === inputCol.header) {
    outputCol = scores
      .filter(s => s.header !== inputCol.header)
      .reduce((best, curr) => curr.outputScore > best.outputScore ? curr : best, scores[0]);
  }
  
  // Find label column (prefer non-numeric columns)
  const labelCol = scores
    .filter(s => s.header !== inputCol.header && s.header !== outputCol.header)
    .reduce((best, curr) => curr.labelScore > best.labelScore ? curr : best, scores[0]);
  
  return {
    input: inputCol.header,
    output: outputCol.header,
    label: labelCol.header && labelCol.labelScore > 5 ? labelCol.header : undefined
  };
}

/**
 * Parse pasted table data and auto-detect column mapping
 */
export function parseTableData(pastedText: string): ParsedTableData {
  if (!pastedText || pastedText.trim().length === 0) {
    throw new Error('No data provided');
  }
  
  // Split into lines
  const lines = pastedText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);
  
  if (lines.length === 0) {
    throw new Error('No data rows found');
  }
  
  // Detect delimiter
  const delimiter = detectDelimiter(pastedText);
  
  // Parse headers (first line)
  const rawHeaders = lines[0].split(delimiter).map(h => h.trim()).filter(h => h.length > 0);
  
  if (rawHeaders.length === 0) {
    throw new Error('No column headers found');
  }
  
  // Parse data rows
  const rows: Array<Record<string, string>> = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(delimiter);
    const row: Record<string, string> = {};
    
    rawHeaders.forEach((header, idx) => {
      row[header] = (values[idx] || '').trim();
    });
    
    // Only add row if it has at least one non-empty value
    if (Object.values(row).some(v => v.length > 0)) {
      rows.push(row);
    }
  }
  
  if (rows.length === 0) {
    throw new Error('No data rows found after parsing');
  }
  
  // Auto-detect column mapping
  const detectedMapping = detectColumnMapping(rawHeaders, rows);
  
  return {
    headers: rawHeaders,
    rows,
    detectedMapping
  };
}

