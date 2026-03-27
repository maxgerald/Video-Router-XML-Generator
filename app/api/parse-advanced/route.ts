import { NextRequest, NextResponse } from 'next/server';
import { parseXlsxRange } from '@/lib/parseXlsx';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fileBuffer, ranges } = body;

    if (!fileBuffer || !ranges || !Array.isArray(ranges)) {
      return NextResponse.json(
        { error: 'Invalid request. Expected fileBuffer and ranges array.' },
        { status: 400 }
      );
    }

    // Convert base64 buffer back to ArrayBuffer
    const buffer = Buffer.from(fileBuffer, 'base64').buffer;
    
    const allRows: Array<Record<string, string>> = [];
    const errors: string[] = [];
    const processedRanges: Array<{
      range: string;
      deviceName?: string;
      rowCount: number;
    }> = [];

    // Process each range
    for (const rangeConfig of ranges) {
      try {
        const rangeData = await parseXlsxRange(
          buffer,
          rangeConfig.sheetName,
          rangeConfig.range,
          rangeConfig.orientation
        );

        // Map the columns according to the configuration
        const mappedRows = rangeData.rows.map(row => {
          const mappedRow: Record<string, string> = {};
          
          // Map input column
          if (rangeConfig.inputColumn && row[rangeConfig.inputColumn]) {
            mappedRow.input = row[rangeConfig.inputColumn];
          }
          
          // Map output column
          if (rangeConfig.outputColumn && row[rangeConfig.outputColumn]) {
            mappedRow.output = row[rangeConfig.outputColumn];
          }
          
          // Map label column
          if (rangeConfig.labelColumn && row[rangeConfig.labelColumn]) {
            mappedRow.label = row[rangeConfig.labelColumn];
          }
          
          // Add device name if specified
          if (rangeConfig.deviceName) {
            mappedRow.device = rangeConfig.deviceName;
          }
          
          // Add range identifier
          mappedRow.range = rangeConfig.range;
          
          return mappedRow;
        }).filter(row => row.input && row.output); // Only include rows with both input and output

        allRows.push(...mappedRows);
        processedRanges.push({
          range: rangeConfig.range,
          deviceName: rangeConfig.deviceName,
          rowCount: mappedRows.length
        });

      } catch (error) {
        errors.push(`Failed to process range ${rangeConfig.range}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Create headers based on the mapped data
    const headers = ['input', 'output'];
    if (allRows.some(row => row.label)) headers.push('label');
    if (allRows.some(row => row.device)) headers.push('device');
    if (allRows.some(row => row.range)) headers.push('range');

    return NextResponse.json({
      headers,
      rows: allRows,
      errors,
      processedRanges,
      totalRows: allRows.length
    });

  } catch (error) {
    console.error('Advanced parse API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
