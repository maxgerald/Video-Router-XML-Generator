/**
 * Intelligent range detection for video routing data
 * Automatically identifies potential Input, Output, and Label columns
 */

export interface DetectedRange {
  range: string;
  confidence: number;
  reasoning: string;
  inputColumn?: string;
  outputColumn?: string;
  labelColumn?: string;
}

export interface ColumnAnalysis {
  header: string;
  columnIndex: number;
  inputScore: number;
  outputScore: number;
  labelScore: number;
  reasoning: string[];
}

// Comprehensive word lists for video production and routing terminology
const INPUT_KEYWORDS = [
  // Direct input terms
  'input', 'inputs', 'in', 'ins', 'source', 'sources', 'src',
  'origination', 'origin', 'from', 'feed', 'incoming',
  
  // Video equipment inputs
  'camera', 'cameras', 'cam', 'cams', 'cctv', 'security',
  'satellite', 'sat', 'antenna', 'rf', 'coax',
  'hdmi', 'sdi', 'component', 'composite', 'vga', 'dvi',
  'fiber', 'optical', 'ethernet', 'ip', 'network',
  'wireless', 'wifi', 'bluetooth',
  '2110', '12g', '3g', '6g', 'hd-sdi', 'uhd',
  
  // Production inputs
  'playback', 'pb', 'server', 'media', 'storage',
  'graphics', 'gfx', 'cg', 'character', 'generator',
  'switcher', 'mixer', 'audio', 'mic', 'microphone',
  'computer', 'pc', 'mac', 'laptop', 'desktop',
  'stream', 'streaming', 'web', 'internet',
  'replay', 'instant', 'slowmo', 'slo-mo',
  'telestrator', 'tele', 'xpression', 'vmix', 'obs',
  'atem', 'videohub', 'router', 'matrix',
  'observer', 'enc', 'encoder', 'ccu',
  'projector', 'pj', 'distro', 'distribution',
  'mux', 'fiber', 'foh', 'boh',
  
  // Signal types and descriptions
  'video', 'audio', 'sync', 'reference', 'ref',
  'genlock', 'timecode', 'tc', 'black', 'burst',
  'signal', 'feed', 'line', 'return',
  
  // Physical locations
  'stage', 'studio', 'field', 'remote', 'location',
  'truck', 'van', 'mobile', 'portable',
  'desk', 'booth', 'lounge', 'caster',
  'sl', 'sr', 'foh', 'boh', 'stage left', 'stage right',
  'front of house', 'back of house',
  
  // Equipment brands/models
  'sony', 'panasonic', 'canon', 'blackmagic', 'bm', 'aja',
  'ross', 'grass', 'gvg', 'snell', 'miranda',
  'barco', 'christie', 'nec', 'eiki',
  'teranex', 'tnx', 'xpression', 'xp',
  
  // Common abbreviations
  'ch', 'channel', 'port', 'connector', 'jack',
  'plug', 'socket', 'terminal', 'pin'
];

const OUTPUT_KEYWORDS = [
  // Direct output terms
  'output', 'outputs', 'out', 'outs', 'destination', 'dest', 'target',
  'to', 'send', 'sending', 'outgoing', 'egress',
  
  // Video equipment outputs
  'monitor', 'monitors', 'display', 'screen', 'tv', 'television',
  'projector', 'projection', 'led', 'lcd', 'oled', 'plasma',
  'recorder', 'recording', 'tape', 'disk', 'drive',
  'encoder', 'decoder', 'transcoder', 'converter',
  'amplifier', 'amp', 'distribution', 'dist', 'splitter',
  
  // Production outputs
  'transmission', 'tx', 'broadcast', 'air', 'on-air',
  'stream', 'streaming', 'webcast', 'multicast',
  'archive', 'storage', 'backup', 'redundant',
  'preview', 'pv', 'program', 'pgm', 'clean', 'dirty',
  'multiview', 'mv', 'quad', 'split',
  
  // Signal routing
  'router', 'rtr', 'switcher', 'matrix', 'crosspoint',
  'patch', 'patchbay', 'jackfield', 'normalling',
  'atem', 'videohub', 'vh', 'vnx', 'tnx',
  'tie', 'tieline', 'circuit', 'path', 'route',
  
  // Physical destinations
  'control', 'room', 'gallery', 'mcr', 'pcr',
  'transmission', 'tx', 'receive', 'rx', 'rcvr', 'receiver',
  'uplink', 'downlink',
  'satellite', 'fiber', 'microwave', 'atsc', 'dvb',
  
  // Common abbreviations
  'ch', 'channel', 'port', 'connector', 'jack',
  'plug', 'socket', 'terminal', 'pin'
];

const LABEL_KEYWORDS = [
  // Direct label terms
  'label', 'labels', 'name', 'names', 'title', 'titles',
  'description', 'descriptions', 'desc', 'comment', 'comments',
  'note', 'notes', 'remark', 'remarks',
  
  // Content identification
  'content', 'program', 'programme', 'show', 'event',
  'session', 'meeting', 'conference', 'presentation',
  'feed', 'source', 'origin', 'provider',
  
  // Location/venue
  'location', 'venue', 'site', 'place', 'room',
  'studio', 'stage', 'hall', 'auditorium', 'theater',
  'building', 'floor', 'level', 'wing', 'section',
  
  // Time/date
  'time', 'date', 'schedule', 'slot', 'block',
  'session', 'period', 'duration', 'length',
  
  // Technical identifiers
  'id', 'identifier', 'code', 'number', 'ref', 'reference',
  'tag', 'category', 'type', 'format', 'resolution',
  'quality', 'bitrate', 'fps', 'frame', 'rate',
  
  // Status/state
  'status', 'state', 'condition', 'health', 'alarm',
  'warning', 'error', 'fault', 'active', 'inactive',
  'enabled', 'disabled', 'on', 'off', 'up', 'down',
  
  // Common abbreviations
  'desc', 'info', 'details', 'spec', 'config'
];

// Patterns that suggest numeric data (likely port numbers)
const NUMERIC_PATTERNS = [
  /^\d+$/,                    // Pure numbers
  /^[A-Z]+\d+$/,             // Letter followed by number (A1, B2, etc.)
  /^\d+[A-Z]*$/,             // Number followed by optional letters
  /^port\s*\d+$/i,           // "Port 1", "port2", etc.
  /^ch\s*\d+$/i,             // "Ch 1", "ch2", etc.
  /^channel\s*\d+$/i,        // "Channel 1", etc.
  /^input\s*\d+$/i,          // "Input 1", etc.
  /^output\s*\d+$/i,         // "Output 1", etc.
  /^in\s*\d+$/i,             // "In 1", etc.
  /^out\s*\d+$/i             // "Out 1", etc.
];

/**
 * Analyze a column header to determine its likely purpose
 */
export function analyzeColumn(header: string, sampleData: string[]): ColumnAnalysis {
  const headerLower = header.toLowerCase().trim();
  const reasoning: string[] = [];
  
  let inputScore = 0;
  let outputScore = 0;
  let labelScore = 0;
  
  // Check for direct keyword matches
  INPUT_KEYWORDS.forEach(keyword => {
    if (headerLower.includes(keyword)) {
      inputScore += 2;
      reasoning.push(`Contains input keyword: "${keyword}"`);
    }
  });
  
  OUTPUT_KEYWORDS.forEach(keyword => {
    if (headerLower.includes(keyword)) {
      outputScore += 2;
      reasoning.push(`Contains output keyword: "${keyword}"`);
    }
  });
  
  LABEL_KEYWORDS.forEach(keyword => {
    if (headerLower.includes(keyword)) {
      labelScore += 2;
      reasoning.push(`Contains label keyword: "${keyword}"`);
    }
  });
  
  // Check for numeric patterns (likely port numbers)
  const isNumeric = sampleData.some(value => 
    NUMERIC_PATTERNS.some(pattern => pattern.test(value.trim()))
  );
  
  if (isNumeric) {
    if (inputScore > 0) {
      inputScore += 3;
      reasoning.push('Contains numeric data (likely input ports)');
    } else if (outputScore > 0) {
      outputScore += 3;
      reasoning.push('Contains numeric data (likely output ports)');
    } else {
      // If it's numeric but no clear input/output keywords, check position
      // Left columns are often inputs, right columns are often outputs
      reasoning.push('Contains numeric data (could be input or output ports)');
    }
  }
  
  // Check for text data (likely labels)
  const isText = sampleData.some(value => 
    value.trim().length > 0 && !NUMERIC_PATTERNS.some(pattern => pattern.test(value.trim()))
  );
  
  if (isText && labelScore > 0) {
    labelScore += 2;
    reasoning.push('Contains text data (likely labels)');
  }
  
  // Position-based scoring (inputs often on left, outputs on right)
  // This will be handled by the calling function
  
  return {
    header,
    columnIndex: 0, // Will be set by caller
    inputScore,
    outputScore,
    labelScore,
    reasoning
  };
}

/**
 * Detect potential ranges in Excel data
 */
export function detectRanges(
  headers: string[],
  rows: Array<Record<string, string>>,
  sheetName: string
): DetectedRange[] {
  const detectedRanges: DetectedRange[] = [];
  
  // Safety check: return empty array if no headers
  if (!headers || headers.length === 0) {
    return detectedRanges;
  }
  
  // Analyze each column
  const columnAnalyses: ColumnAnalysis[] = headers.map((header, index) => {
    const sampleData = rows.slice(0, 10).map(row => row[header] || '');
    const analysis = analyzeColumn(header, sampleData);
    analysis.columnIndex = index;
    
    // Add position-based scoring
    const totalColumns = headers.length;
    const position = index / (totalColumns - 1); // 0 to 1
    
    if (analysis.inputScore > 0) {
      // Inputs are often on the left
      analysis.inputScore += position < 0.5 ? 1 : 0;
    }
    
    if (analysis.outputScore > 0) {
      // Outputs are often on the right
      analysis.outputScore += position > 0.5 ? 1 : 0;
    }
    
    return analysis;
  });
  
  // Context-aware detection: Handle common column pair patterns
  // Pattern: INPUT + ORIGINATION + DESTINATION
  // In this case: ORIGINATION = source output, DESTINATION = destination input
  const hasInputColumn = columnAnalyses.some(col => 
    col.header.toLowerCase().includes('input') && col.inputScore > 0
  );
  const hasOriginationColumn = columnAnalyses.findIndex(col => 
    col.header.toLowerCase().includes('origination') || col.header.toLowerCase().includes('origin')
  );
  const hasDestinationColumn = columnAnalyses.findIndex(col => 
    col.header.toLowerCase().includes('destination') || col.header.toLowerCase().includes('dest')
  );
  
  // If we have INPUT + ORIGINATION pattern, ORIGINATION is likely the source OUTPUT
  if (hasInputColumn && hasOriginationColumn >= 0) {
    const originationCol = columnAnalyses[hasOriginationColumn];
    // Boost output score for ORIGINATION when paired with INPUT
    originationCol.outputScore = Math.max(originationCol.outputScore, 5);
    originationCol.reasoning.push('ORIGINATION paired with INPUT column (likely source output)');
  }
  
  // Pattern: SIGNAL/SOURCE + ORIGINATION + DESTINATION
  // ORIGINATION = source output, DESTINATION = destination input
  const hasSignalSourceColumn = columnAnalyses.some(col => 
    (col.header.toLowerCase().includes('signal') && col.header.toLowerCase().includes('source')) ||
    col.header.toLowerCase().includes('signal/source')
  );
  
  if (hasSignalSourceColumn && hasOriginationColumn >= 0 && hasDestinationColumn >= 0) {
    // ORIGINATION is the source output
    columnAnalyses[hasOriginationColumn].outputScore = Math.max(columnAnalyses[hasOriginationColumn].outputScore, 5);
    columnAnalyses[hasOriginationColumn].reasoning.push('ORIGINATION in signal flow context (source output)');
    
    // DESTINATION is the destination input (but we already detect this)
    columnAnalyses[hasDestinationColumn].inputScore = Math.max(columnAnalyses[hasDestinationColumn].inputScore, 5);
    columnAnalyses[hasDestinationColumn].reasoning.push('DESTINATION in signal flow context (destination input)');
  }
  
  // Find the best input, output, and label columns
  const bestInput = columnAnalyses.reduce((best, current) => 
    current.inputScore > best.inputScore ? current : best,
    { header: '', columnIndex: 0, inputScore: 0, outputScore: 0, labelScore: 0, reasoning: [] }
  );
  
  const bestOutput = columnAnalyses.reduce((best, current) => 
    current.outputScore > best.outputScore ? current : best,
    { header: '', columnIndex: 0, inputScore: 0, outputScore: 0, labelScore: 0, reasoning: [] }
  );
  
  const bestLabel = columnAnalyses.reduce((best, current) => 
    current.labelScore > best.labelScore ? current : best,
    { header: '', columnIndex: 0, inputScore: 0, outputScore: 0, labelScore: 0, reasoning: [] }
  );
  
  // Create detected range if we have good candidates
  if (bestInput.inputScore > 0 || bestOutput.outputScore > 0) {
    const startCol = Math.min(
      bestInput.inputScore > 0 ? bestInput.columnIndex : bestOutput.columnIndex,
      bestOutput.outputScore > 0 ? bestOutput.columnIndex : bestInput.columnIndex
    );
    
    const endCol = Math.max(
      bestInput.inputScore > 0 ? bestInput.columnIndex : bestOutput.columnIndex,
      bestOutput.outputScore > 0 ? bestOutput.columnIndex : bestInput.columnIndex
    );
    
    // Convert to Excel column letters
    const startColLetter = numberToColumnLetter(startCol + 1);
    const endColLetter = numberToColumnLetter(endCol + 1);
    const startRow = 1;
    const endRow = Math.min(rows.length + 1, 100); // Cap at 100 rows
    
    const range = `${startColLetter}${startRow}:${endColLetter}${endRow}`;
    
    // Calculate confidence based on scores
    const confidence = Math.min(100, 
      (bestInput.inputScore + bestOutput.outputScore + (bestLabel.labelScore * 0.5)) * 10
    );
    
    const reasoning = [
      `Detected potential routing data in ${sheetName}`,
      bestInput.inputScore > 0 ? `Input column: "${bestInput.header}" (score: ${bestInput.inputScore})` : '',
      bestOutput.outputScore > 0 ? `Output column: "${bestOutput.header}" (score: ${bestOutput.outputScore})` : '',
      bestLabel.labelScore > 0 ? `Label column: "${bestLabel.header}" (score: ${bestLabel.labelScore})` : '',
      `Range: ${range}`
    ].filter(Boolean).join('; ');
    
    detectedRanges.push({
      range,
      confidence,
      reasoning,
      inputColumn: bestInput.inputScore > 0 ? bestInput.header : undefined,
      outputColumn: bestOutput.outputScore > 0 ? bestOutput.header : undefined,
      labelColumn: bestLabel.labelScore > 0 ? bestLabel.header : undefined
    });
  }
  
  // Sort by confidence
  return detectedRanges.sort((a, b) => b.confidence - a.confidence);
}

/**
 * Convert column number to Excel column letter (1=A, 2=B, etc.)
 */
function numberToColumnLetter(num: number): string {
  let result = '';
  while (num > 0) {
    num--;
    result = String.fromCharCode(65 + (num % 26)) + result;
    num = Math.floor(num / 26);
  }
  return result;
}

/**
 * Get suggested ranges for a sheet, prioritizing table ranges
 */
export function getSuggestedRanges(
  headers: string[],
  rows: Array<Record<string, string>>,
  sheetName: string,
  tables?: Array<{ range: string; headers: string[] }>
): string[] {
  const suggestions: string[] = [];
  
  // First, add table ranges if available
  if (tables && tables.length > 0) {
    tables.forEach(table => {
      suggestions.push(table.range);
    });
  }
  
  // Then add detected ranges
  const detectedRanges = detectRanges(headers, rows, sheetName);
  detectedRanges.forEach(detected => {
    if (!suggestions.includes(detected.range)) {
      suggestions.push(detected.range);
    }
  });
  
  // Add some default suggestions if none found
  if (suggestions.length === 0) {
    suggestions.push('A1:Z100', 'A1:F50', 'A1:J20');
  }
  
  return suggestions;
}
