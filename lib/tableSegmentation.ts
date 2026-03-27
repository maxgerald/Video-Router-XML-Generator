/**
 * Table Segmentation for Multi-Table Sheets
 * 
 * Real-world I/O documents often have multiple tables on a single sheet:
 * - Physical Input labels (what's plugged into input ports)
 * - Physical Output labels (what's plugged into output ports)
 * - Signal routing rules (which inputs route to which outputs)
 * 
 * This module identifies distinct tables within a sheet.
 */

export interface TableSegment {
  name: string;
  startRow: number;
  endRow: number;
  headers: string[];
  headerRow: number;
  rowCount: number;
  columnCount: number;
  data: Array<Record<string, string>>;
  confidence: number;
  tableType?: 'input-labels' | 'output-labels' | 'routing' | 'unknown';
}

/**
 * Detect multiple tables within sheet data
 */
export function segmentTables(
  headers: string[],
  rows: Array<Record<string, string>>,
  minRowsPerTable: number = 2
): TableSegment[] {
  const segments: TableSegment[] = [];
  
  if (!headers || !rows || rows.length === 0) {
    return segments;
  }
  
  // Strategy: Look for patterns that indicate table boundaries:
  // 1. Repeated header-like rows (indicates new table)
  // 2. Blank rows (separator between tables)
  // 3. Change in data structure (columns going empty/full)
  
  let currentSegment: Partial<TableSegment> | null = null;
  let currentData: Array<Record<string, string>> = [];
  let segmentStartRow = 0;
  
  rows.forEach((row, index) => {
    // Check if row is mostly empty (likely a separator)
    const nonEmptyValues = Object.values(row).filter(v => 
      v && String(v).trim() !== ''
    ).length;
    const isEmpty = nonEmptyValues === 0;
    const isSparse = nonEmptyValues < headers.length * 0.3; // Less than 30% filled
    
    // Check if row looks like a header (all caps, short text, keyword matches)
    const isLikelyHeader = Object.values(row).every(v => {
      if (!v || String(v).trim() === '') return true;
      const str = String(v).toLowerCase();
      const isShort = str.length < 30;
      const hasKeywords = str.includes('input') || str.includes('output') || 
                         str.includes('source') || str.includes('destination') ||
                         str.includes('signal') || str.includes('description') ||
                         str.includes('label') || str.includes('name');
      return isShort || hasKeywords;
    });
    
    // Detect table boundary
    const isBoundary = isEmpty || isSparse || (isLikelyHeader && currentData.length > 0);
    
    if (isBoundary && currentData.length >= minRowsPerTable) {
      // Save current segment
      if (currentSegment) {
        const tableType = inferTableType(currentSegment.headers || [], currentData);
        segments.push({
          name: `Table ${segments.length + 1}`,
          startRow: segmentStartRow,
          endRow: index - 1,
          headers: currentSegment.headers || headers,
          headerRow: segmentStartRow,
          rowCount: currentData.length,
          columnCount: (currentSegment.headers || headers).length,
          data: currentData,
          confidence: calculateTableConfidence(currentData),
          tableType
        });
      }
      
      // Start new segment
      if (isLikelyHeader && !isEmpty) {
        // This row is a new header
        currentSegment = {
          headers: Object.values(row).map(v => String(v || ''))
        };
        currentData = [];
        segmentStartRow = index + 1;
      } else {
        // Blank/sparse row, next data row will start new segment
        currentSegment = null;
        currentData = [];
        segmentStartRow = index + 1;
      }
    } else if (!isEmpty && !isSparse) {
      // This is data row
      if (!currentSegment) {
        // First data row after boundary, use original headers
        currentSegment = { headers };
      }
      currentData.push(row);
    }
  });
  
  // Save final segment if exists (`currentSegment` is reassigned in forEach; assert type for checker)
  if (currentData.length >= minRowsPerTable) {
    const seg = currentSegment as Partial<TableSegment> | null;
    const segHeaders = seg?.headers ?? headers;
    const tableType = inferTableType(segHeaders, currentData);
    segments.push({
      name: `Table ${segments.length + 1}`,
      startRow: segmentStartRow,
      endRow: rows.length - 1,
      headers: segHeaders,
      headerRow: segmentStartRow,
      rowCount: currentData.length,
      columnCount: segHeaders.length,
      data: currentData,
      confidence: calculateTableConfidence(currentData),
      tableType
    });
  }
  
  return segments;
}

/**
 * Infer what type of table this is based on content
 */
function inferTableType(
  headers: string[],
  data: Array<Record<string, string>>
): TableSegment['tableType'] {
  const headerStr = headers.join(' ').toLowerCase();
  const sampleData = data.slice(0, 5).map(row => 
    Object.values(row).join(' ').toLowerCase()
  ).join(' ');
  
  // Check for routing patterns (multiple device/port references)
  const hasMultipleDevices = sampleData.match(/\b\w+\s*-\s*(input|output)\s*\d+/gi)?.length || 0;
  
  // Input labels table: Has INPUT/IN column, data like "INPUT 1", "INPUT 2"
  const hasInputColumn = headerStr.includes('input') || headerStr.includes(' in ');
  const hasSequentialInputs = sampleData.match(/input\s*\d+/gi)?.length || 0;
  
  // Output labels table: Has OUTPUT/OUT column, data like "OUTPUT 1", "OUTPUT 2"  
  const hasOutputColumn = headerStr.includes('output') || headerStr.includes(' out ');
  const hasSequentialOutputs = sampleData.match(/output\s*\d+/gi)?.length || 0;
  
  // Routing table: Has both origination and destination references
  const hasOriginationAndDest = 
    (headerStr.includes('origination') || headerStr.includes('source')) &&
    (headerStr.includes('destination') || headerStr.includes('dest'));
  
  // Confidence scoring
  if (hasOriginationAndDest && hasMultipleDevices > 3) {
    return 'routing';
  } else if (hasInputColumn && hasSequentialInputs > 2 && !hasOriginationAndDest) {
    return 'input-labels';
  } else if (hasOutputColumn && hasSequentialOutputs > 2 && !hasOriginationAndDest) {
    return 'output-labels';
  }
  
  // Default: if it has routing-like columns, assume routing
  if (hasOriginationAndDest || hasMultipleDevices > 2) {
    return 'routing';
  }
  
  return 'unknown';
}

/**
 * Calculate confidence that this is a valid table
 */
function calculateTableConfidence(data: Array<Record<string, string>>): number {
  if (data.length === 0) return 0;
  
  // Check data consistency
  let confidence = 50; // Base confidence
  
  // More rows = higher confidence
  if (data.length >= 5) confidence += 20;
  if (data.length >= 10) confidence += 10;
  
  // Check if data is consistent (similar fill rates across rows)
  const fillRates = data.map(row => {
    const filled = Object.values(row).filter(v => v && String(v).trim() !== '').length;
    return filled / Object.keys(row).length;
  });
  
  const avgFillRate = fillRates.reduce((a, b) => a + b, 0) / fillRates.length;
  const fillRateVariance = fillRates.reduce((sum, rate) => 
    sum + Math.pow(rate - avgFillRate, 2), 0
  ) / fillRates.length;
  
  // Low variance = consistent data = higher confidence
  if (fillRateVariance < 0.1) confidence += 20;
  
  return Math.min(100, confidence);
}

/**
 * Find the best routing table among segments
 */
export function findRoutingTable(segments: TableSegment[]): TableSegment | null {
  // Prioritize tables marked as 'routing'
  const routingTables = segments.filter(s => s.tableType === 'routing');
  if (routingTables.length > 0) {
    // Return the one with most rows
    return routingTables.reduce((best, current) => 
      current.rowCount > best.rowCount ? current : best
    );
  }
  
  // Fallback: return largest table
  if (segments.length > 0) {
    return segments.reduce((best, current) => 
      current.rowCount > best.rowCount ? current : best
    );
  }
  
  return null;
}

/**
 * Get device labels from input/output label tables
 */
export function extractDeviceLabels(segments: TableSegment[]): {
  inputLabels: Record<number, string>;
  outputLabels: Record<number, string>;
} {
  const inputLabels: Record<number, string> = {};
  const outputLabels: Record<number, string> = {};
  
  segments.forEach(segment => {
    if (segment.tableType === 'input-labels') {
      // Extract input port numbers and labels
      segment.data.forEach(row => {
        Object.entries(row).forEach(([key, value]) => {
          const portMatch = String(value).match(/input\s*(\d+)/i);
          if (portMatch) {
            const portNum = parseInt(portMatch[1]);
            // Find label column (usually description/name)
            const label = row['DESCRIPTION'] || row['NAME'] || row['LABEL'] || value;
            inputLabels[portNum] = String(label);
          }
        });
      });
    } else if (segment.tableType === 'output-labels') {
      // Extract output port numbers and labels
      segment.data.forEach(row => {
        Object.entries(row).forEach(([key, value]) => {
          const portMatch = String(value).match(/output\s*(\d+)/i);
          if (portMatch) {
            const portNum = parseInt(portMatch[1]);
            const label = row['DESCRIPTION'] || row['NAME'] || row['LABEL'] || value;
            outputLabels[portNum] = String(label);
          }
        });
      });
    }
  });
  
  return { inputLabels, outputLabels };
}

