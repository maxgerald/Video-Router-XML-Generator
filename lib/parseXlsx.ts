import * as ExcelJS from 'exceljs';

/**
 * Detect tables within a worksheet using CONTENT-BASED detection
 * 
 * Key strategy: Look for sequential INPUT/OUTPUT patterns in cell values (not just headers!)
 * - Find groups of 8+ cells containing "INPUT 1", "INPUT 2", etc.
 * - Find groups of 8+ cells containing "OUTPUT 1", "OUTPUT 2", etc.
 * - These indicate device port lists (router/switcher I/O tables)
 * - Prioritize OUTPUT detection as it's usually paired with inputs
 */
function detectTables(worksheet: ExcelJS.Worksheet): TableInfo[] {
  const tables: TableInfo[] = [];
  
  if (!worksheet || !worksheet.actualRowCount || !worksheet.actualColumnCount) {
    return tables;
  }
  
  const maxRow = Math.min(worksheet.actualRowCount, 1000);
  const maxCol = Math.min(worksheet.actualColumnCount, 50);
  
  // Common router sizes to validate detection (12x12, 20x20, 40x40, 120x120, 144x144)
  const ROUTER_SIZES = [8, 12, 16, 20, 24, 32, 40, 44, 48, 72, 120, 144, 288];
  
  interface PortGroup {
    startRow: number;
    endRow: number;
    device: string;
    portType: 'input' | 'output';
    count: number;
    column: number;
  }
  
  const portGroups: PortGroup[] = [];
  
  // Scan each column for INPUT/OUTPUT patterns in cell content
  for (let col = 1; col <= maxCol; col++) {
    let currentGroup: Partial<PortGroup> | null = null;
    let lastPortNum = 0;
    
    for (let row = 1; row <= maxRow; row++) {
      const cell = worksheet.getCell(row, col);
      const cellValue = String(cell.result !== undefined ? cell.result : cell.value || '');
      
      // Match patterns: "DEVICE - INPUT 1", "VH12OX - OUTPUT 49", "INPUT 1", "OUTPUT 23"
      const inputMatch = cellValue.match(/(.+?)?\s*-?\s*INPUT\s+(\d+)/i);
      const outputMatch = cellValue.match(/(.+?)?\s*-?\s*OUTPUT\s+(\d+)/i);
      
      if (inputMatch || outputMatch) {
        const isInput = !!inputMatch;
        const match = inputMatch || outputMatch;
        const deviceName = (match![1] || '').trim();
        const portNum = parseInt(match![2]);
        
        if (!currentGroup) {
          // Start new group
          currentGroup = {
            startRow: row,
            endRow: row,
            device: deviceName,
            portType: isInput ? 'input' : 'output',
            count: 1,
            column: col
          };
          lastPortNum = portNum;
        } else if (
          currentGroup.portType === (isInput ? 'input' : 'output') &&
          (currentGroup.device === deviceName || !currentGroup.device || !deviceName) &&
          portNum >= lastPortNum // Ports should be sequential
        ) {
          // Continue group
          currentGroup.count!++;
          currentGroup.endRow = row;
          lastPortNum = portNum;
          if (!currentGroup.device && deviceName) {
            currentGroup.device = deviceName;
          }
        } else {
          // Different pattern, save if large enough
          if (currentGroup.count! >= 8) {
            portGroups.push(currentGroup as PortGroup);
          }
          // Start new group
          currentGroup = {
            startRow: row,
            endRow: row,
            device: deviceName,
            portType: isInput ? 'input' : 'output',
            count: 1,
            column: col
          };
          lastPortNum = portNum;
        }
      } else {
        // No match, save current group if valid
        if (currentGroup && currentGroup.count! >= 8) {
          portGroups.push(currentGroup as PortGroup);
        }
        currentGroup = null;
      }
    }
    
    // Save final group
    if (currentGroup && currentGroup.count! >= 8) {
      portGroups.push(currentGroup as PortGroup);
    }
  }
  
  // Convert port groups to tables with extended ranges
  portGroups.forEach((group) => {
    // Find header row (1-2 rows above start, look for bold or keyword-rich row)
    let headerRow = Math.max(1, group.startRow - 1);
    
    // Check if this row has header keywords or is bold
    const cell = worksheet.getCell(headerRow, group.column);
    const value = String(cell.result !== undefined ? cell.result : cell.value || '');
    const isBold = cell.font?.bold || false;
    const hasKeywords = value.toLowerCase().match(/io|input|output|signal|source|dest|origin|label|desc|cable/);
    
    if (!hasKeywords && !isBold && headerRow > 1) {
      headerRow--; // Try one row higher
    }
    
    // Extract all headers from this row (up to 8 columns from the port column)
    const headers: string[] = [];
    let endCol = group.column;
    
    for (let c = group.column; c <= Math.min(group.column + 7, maxCol); c++) {
      const headerCell = worksheet.getCell(headerRow, c);
      const headerValue = String(headerCell.result !== undefined ? headerCell.result : headerCell.value || '').trim();
      headers.push(headerValue || `Column_${c}`);
      
      // Track the rightmost column with data in the group
      if (headerValue || c === group.column) {
        endCol = c;
      }
    }
    
    // Validate against common router sizes
    const matchesSize = ROUTER_SIZES.some(size => Math.abs(group.count - size) <= 3);
    
    tables.push({
      name: `${group.device || 'Device'} ${group.portType === 'input' ? 'Inputs' : 'Outputs'} (${group.count} ports)`,
      range: `${numberToColumnLetter(group.column)}${headerRow}:${numberToColumnLetter(endCol)}${group.endRow}`,
      startRow: headerRow,
      endRow: group.endRow,
      startCol: group.column,
      endCol: endCol,
      headers: headers,
      hasHeaders: true
    });
  });
  
  return tables;
}

/**
 * Find the extent of a data region starting from a given cell
 */
function findDataRegion(
  worksheet: ExcelJS.Worksheet, 
  startRow: number, 
  startCol: number, 
  maxRow: number, 
  maxCol: number
): { startRow: number; endRow: number; startCol: number; endCol: number } {
  let endRow = startRow;
  let endCol = startCol;
  
  // Find the rightmost column with data
  for (let col = startCol; col <= maxCol; col++) {
    let hasDataInColumn = false;
    for (let row = startRow; row <= maxRow; row++) {
      const cell = worksheet.getCell(row, col);
      const cellValue = cell.result !== undefined ? cell.result : cell.value;
      if (cellValue && String(cellValue).trim() !== '') {
        hasDataInColumn = true;
        endRow = Math.max(endRow, row);
        break;
      }
    }
    if (hasDataInColumn) {
      endCol = col;
    } else {
      break; // Stop if we hit an empty column
    }
  }
  
  // Find the bottommost row with data
  for (let row = startRow; row <= maxRow; row++) {
    let hasDataInRow = false;
    for (let col = startCol; col <= endCol; col++) {
      const cell = worksheet.getCell(row, col);
      const cellValue = cell.result !== undefined ? cell.result : cell.value;
      if (cellValue && String(cellValue).trim() !== '') {
        hasDataInRow = true;
        break;
      }
    }
    if (hasDataInRow) {
      endRow = row;
    } else {
      break; // Stop if we hit an empty row
    }
  }
  
  return { startRow, endRow, startCol, endCol };
}

/**
 * Extract headers from the first row of a data region
 */
function extractHeaders(worksheet: ExcelJS.Worksheet, region: { startRow: number; startCol: number; endCol: number }): string[] {
  const headers: string[] = [];
  
  for (let col = region.startCol; col <= region.endCol; col++) {
    const cell = worksheet.getCell(region.startRow, col);
    const cellValue = cell.result !== undefined ? cell.result : cell.value;
    const header = cellValue ? String(cellValue).trim() : `Column_${col}`;
    headers.push(header);
  }
  
  return headers;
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
 * Parse XLSX data from a buffer or file
 */
export interface ParsedXlsxResult {
  headers: string[];
  rows: Array<Record<string, string>>;
  errors: string[];
  sheets?: SheetInfo[];
  selectedSheet?: string;
  selectedRange?: string;
}

export interface SheetInfo {
  name: string;
  index: number;
  rowCount: number;
  columnCount: number;
  hasData: boolean;
  preview?: string[][];
  tables?: TableInfo[];
}

export interface TableInfo {
  name: string;
  range: string;
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
  headers: string[];
  hasHeaders: boolean;
  portType?: 'input' | 'output';
  deviceName?: string;
  portCount?: number;
  matchesStandardSize?: boolean;
}

export interface RangeInfo {
  sheetName: string;
  range: string;
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
  headers: string[];
  rows: Array<Record<string, string>>;
}

export interface ParseXlsxOptions {
  /** 0-based index into `workbook.worksheets`. When omitted, first worksheet with data is used. */
  sheetIndex?: number;
}

export async function parseXlsx(buffer: ArrayBuffer, options?: ParseXlsxOptions): Promise<ParsedXlsxResult> {
  const result: ParsedXlsxResult = {
    headers: [],
    rows: [],
    errors: []
  };

  try {
    // Create a new workbook instance
    const workbook = new ExcelJS.Workbook();
    
    // Load the buffer
    await workbook.xlsx.load(buffer);
    
    // Get all worksheets and their info
    result.sheets = workbook.worksheets.map((worksheet, index) => {
      const dimensions = worksheet.dimensions;
      const rowCount = dimensions ? dimensions.bottom - dimensions.top + 1 : 0;
      const columnCount = dimensions ? dimensions.right - dimensions.left + 1 : 0;
      
      // Get a small preview of the sheet
      const preview: string[][] = [];
      for (let row = 1; row <= Math.min(5, rowCount); row++) {
        const rowData: string[] = [];
        for (let col = 1; col <= Math.min(10, columnCount); col++) {
          const cell = worksheet.getCell(row, col);
          // Use calculated result instead of formula
          const cellValue = cell.result !== undefined ? cell.result : cell.value;
          rowData.push(String(cellValue || ''));
        }
        preview.push(rowData);
      }
      
      // Detect tables within this worksheet
      const tables = detectTables(worksheet);
      
      return {
        name: worksheet.name,
        index,
        rowCount,
        columnCount,
        hasData: rowCount > 0 && columnCount > 0,
        preview,
        tables: tables
      };
    });
    
    let worksheet: ExcelJS.Worksheet | undefined;
    if (options?.sheetIndex !== undefined && options.sheetIndex >= 0) {
      worksheet = workbook.worksheets[options.sheetIndex];
      if (!worksheet) {
        result.errors.push(`There is no sheet at index ${options.sheetIndex + 1} in this workbook.`);
        return result;
      }
    } else {
      worksheet = workbook.worksheets.find(ws => {
        const dimensions = ws.dimensions;
        return dimensions && dimensions.bottom > dimensions.top && dimensions.right > dimensions.left;
      }) || workbook.worksheets[0];
    }
    
    if (!worksheet) {
      result.errors.push('No worksheets found in the Excel file');
      return result;
    }

    // Smart header detection - look for the first row with meaningful data
    let headerRowIndex = 0;
    let maxColumns = 0;
    
    // Find the row with the most non-empty cells (likely headers)
    worksheet.eachRow((row, rowNumber) => {
      let nonEmptyCells = 0;
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        if (cell.value && String(cell.value).trim()) {
          nonEmptyCells++;
        }
      });
      
      if (nonEmptyCells > maxColumns) {
        maxColumns = nonEmptyCells;
        headerRowIndex = rowNumber - 1; // Convert to 0-based index
      }
    });

    // Get all rows starting from the detected header row
    const rows: any[][] = [];
    let currentRowIndex = 0;
    
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber - 1 >= headerRowIndex) {
        const rowData: any[] = [];
        row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          // Use calculated result instead of formula
          const cellValue = cell.result !== undefined ? cell.result : cell.value;
          rowData[colNumber - 1] = cellValue || '';
        });
        rows.push(rowData);
        currentRowIndex++;
      }
    });

    if (rows.length === 0) {
      result.errors.push('No data found in the Excel file');
      return result;
    }

    // Extract headers from the first row
    const rawHeaders = rows[0].map(header => String(header || '').trim());
    
    // Clean up headers - remove empty ones and create meaningful names
    result.headers = rawHeaders.map((header, index) => {
      if (header) {
        return header;
      } else {
        // Create a meaningful header for empty columns
        return `Column_${index + 1}`;
      }
    });

    // Convert remaining rows to objects
    result.rows = rows.slice(1).map((row, rowIndex) => {
      const rowObj: Record<string, string> = {};
      result.headers.forEach((header, colIndex) => {
        const value = row[colIndex];
        // Handle different data types
        if (value === null || value === undefined) {
          rowObj[header] = '';
        } else if (typeof value === 'object' && value.text) {
          // Handle rich text objects
          rowObj[header] = String(value.text).trim();
        } else if (typeof value === 'number') {
          // Handle numbers - keep as string but preserve formatting
          rowObj[header] = String(value);
        } else {
          rowObj[header] = String(value).trim();
        }
      });
      return rowObj;
    }).filter(row => {
      // Filter out completely empty rows
      return Object.values(row).some(value => value !== '');
    });

    // Add parsing statistics
    if (result.rows.length === 0) {
      result.errors.push('No data rows found after processing headers');
    } else {
      console.log(`Parsed ${result.rows.length} rows with ${result.headers.length} columns`);
    }

  } catch (error) {
    result.errors.push(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return result;
}

/**
 * Parse a specific range from an Excel file
 */
export async function parseXlsxRange(
  buffer: ArrayBuffer, 
  sheetName: string, 
  range: string,
  orientation: 'rows' | 'columns' = 'rows'
): Promise<RangeInfo> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  
  const worksheet = workbook.getWorksheet(sheetName);
  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found`);
  }
  
  // Parse range (e.g., "A125:F166")
  const rangeMatch = range.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);
  if (!rangeMatch) {
    throw new Error(`Invalid range format: ${range}`);
  }
  
  const [, startColStr, startRowStr, endColStr, endRowStr] = rangeMatch;
  const startRow = parseInt(startRowStr);
  const endRow = parseInt(endRowStr);
  const startCol = columnLetterToNumber(startColStr);
  const endCol = columnLetterToNumber(endColStr);
  
  const headers: string[] = [];
  const rows: Array<Record<string, string>> = [];
  
  if (orientation === 'rows') {
    // Headers are in the first row of the range
    for (let col = startCol; col <= endCol; col++) {
      const cell = worksheet.getCell(startRow, col);
      // Use calculated result instead of formula
      const cellValue = cell.result !== undefined ? cell.result : cell.value;
      headers.push(String(cellValue || `Column_${col}`));
    }
    
    // Data rows
    for (let row = startRow + 1; row <= endRow; row++) {
      const rowData: Record<string, string> = {};
      headers.forEach((header, colIndex) => {
        const cell = worksheet.getCell(row, startCol + colIndex);
        // Use calculated result instead of formula
        const cellValue = cell.result !== undefined ? cell.result : cell.value;
        rowData[header] = String(cellValue || '').trim();
      });
      
      // Only add non-empty rows
      if (Object.values(rowData).some(value => value !== '')) {
        rows.push(rowData);
      }
    }
  } else {
    // Headers are in the first column of the range
    for (let row = startRow; row <= endRow; row++) {
      const cell = worksheet.getCell(row, startCol);
      // Use calculated result instead of formula
      const cellValue = cell.result !== undefined ? cell.result : cell.value;
      headers.push(String(cellValue || `Row_${row}`));
    }
    
    // Data columns
    for (let col = startCol + 1; col <= endCol; col++) {
      const colData: Record<string, string> = {};
      headers.forEach((header, rowIndex) => {
        const cell = worksheet.getCell(startRow + rowIndex, col);
        // Use calculated result instead of formula
        const cellValue = cell.result !== undefined ? cell.result : cell.value;
        colData[header] = String(cellValue || '').trim();
      });
      
      // Only add non-empty columns
      if (Object.values(colData).some(value => value !== '')) {
        rows.push(colData);
      }
    }
  }
  
  return {
    sheetName,
    range,
    startRow,
    endRow,
    startCol,
    endCol,
    headers,
    rows
  };
}

/**
 * Get all worksheets from an Excel file
 */
export async function getXlsxSheets(buffer: ArrayBuffer): Promise<SheetInfo[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  
  return workbook.worksheets.map((worksheet, index) => {
    const dimensions = worksheet.dimensions;
    const rowCount = dimensions ? dimensions.bottom - dimensions.top + 1 : 0;
    const columnCount = dimensions ? dimensions.right - dimensions.left + 1 : 0;
    
    // Get a preview of the sheet
    const preview: string[][] = [];
    for (let row = 1; row <= Math.min(10, rowCount); row++) {
      const rowData: string[] = [];
      for (let col = 1; col <= Math.min(15, columnCount); col++) {
        const cell = worksheet.getCell(row, col);
        // Use calculated result instead of formula
        const cellValue = cell.result !== undefined ? cell.result : cell.value;
        rowData.push(String(cellValue || ''));
      }
      preview.push(rowData);
    }
    
    return {
      name: worksheet.name,
      index,
      rowCount,
      columnCount,
      hasData: rowCount > 0 && columnCount > 0,
      preview
    };
  });
}

/**
 * Convert column letter to number (A=1, B=2, etc.)
 */
function columnLetterToNumber(letter: string): number {
  let result = 0;
  for (let i = 0; i < letter.length; i++) {
    result = result * 26 + (letter.charCodeAt(i) - 'A'.charCodeAt(0) + 1);
  }
  return result;
}

/**
 * Convert XLSX to CSV format for consistent processing
 */
export async function xlsxToCsv(buffer: ArrayBuffer): Promise<string> {
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    
    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new Error('No worksheets found');
    }

    let csvContent = '';
    worksheet.eachRow((row, rowNumber) => {
      const rowData: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        // Use calculated result instead of formula
        const cellValue = cell.result !== undefined ? cell.result : cell.value;
        const value = cellValue || '';
        // Escape CSV values that contain commas or quotes
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          rowData[colNumber - 1] = `"${stringValue.replace(/"/g, '""')}"`;
        } else {
          rowData[colNumber - 1] = stringValue;
        }
      });
      csvContent += rowData.join(',') + '\n';
    });
    
    return csvContent;
  } catch (error) {
    throw new Error(`Failed to convert Excel to CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
