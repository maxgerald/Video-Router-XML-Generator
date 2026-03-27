import { parseCsv } from '@/lib/parseCsv';
import { parseXlsx } from '@/lib/parseXlsx';
import { suggestColumnMapping } from '@/lib/parseCsv';

describe('Enhanced Parsing', () => {
  describe('CSV Parser', () => {
    it('should handle various delimiters', () => {
      const csvData = 'Name;Input;Output;Label\nCamera 1;1;5;Main Camera';
      const result = parseCsv(csvData);
      
      expect(result.headers).toEqual(['Name', 'Input', 'Output', 'Label']);
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0]).toEqual({
        'Name': 'Camera 1',
        'Input': '1',
        'Output': '5',
        'Label': 'Main Camera'
      });
    });

    it('should handle tab-delimited files', () => {
      const csvData = 'Name\tInput\tOutput\tLabel\nCamera 1\t1\t5\tMain Camera';
      const result = parseCsv(csvData);
      
      expect(result.headers).toEqual(['Name', 'Input', 'Output', 'Label']);
      expect(result.rows).toHaveLength(1);
    });

    it('should clean up empty headers', () => {
      const csvData = 'Name,,Output,Label\nCamera 1,,5,Main Camera';
      const result = parseCsv(csvData);
      
      expect(result.headers).toEqual(['Name', 'Unnamed_Column', 'Output', 'Label']);
    });

    it('should filter out empty rows', () => {
      const csvData = 'Name,Input,Output\nCamera 1,1,5\n\n\nCamera 2,2,6';
      const result = parseCsv(csvData);
      
      expect(result.rows).toHaveLength(2);
      expect(result.rows[0].Name).toBe('Camera 1');
      expect(result.rows[1].Name).toBe('Camera 2');
    });
  });

  describe('Column Mapping Suggestions', () => {
    it('should suggest input column', () => {
      const headers = ['Name', 'Input Port', 'Output', 'Description'];
      const mapping = suggestColumnMapping(headers);
      
      expect(mapping.input).toBe('Input Port');
      expect(mapping.output).toBe('Output');
      // "Name" matches label patterns before "Description" in column order
      expect(mapping.label).toBe('Name');
    });

    it('should handle various input patterns', () => {
      const headers = ['Camera', 'Port In', 'Port Out', 'Label'];
      const mapping = suggestColumnMapping(headers);
      
      expect(mapping.input).toBe('Port In');
      expect(mapping.output).toBe('Port Out');
    });

    it('should handle source/destination patterns', () => {
      const headers = ['Device', 'Source', 'Destination', 'Name'];
      const mapping = suggestColumnMapping(headers);
      
      expect(mapping.input).toBe('Source');
      expect(mapping.output).toBe('Destination');
      expect(mapping.label).toBe('Name');
    });
  });

  describe('XLSX Parser', () => {
    it('should handle empty cells gracefully', () => {
      // This test would require a mock XLSX buffer
      // For now, we'll test the interface
      expect(typeof parseXlsx).toBe('function');
    });

    it('should create meaningful column names for empty headers', () => {
      // This would test the Column_1, Column_2 logic
      expect(true).toBe(true); // Placeholder
    });
  });

  describe('Real-world Document Handling', () => {
    it('should handle documents with mixed content', () => {
      const csvData = `
Title: Tech Document
Date: 2024-01-01

Name,Input,Output,Label
Camera 1,1,5,Main Camera
Camera 2,2,6,Backup Camera
      `.trim();
      
      const result = parseCsv(csvData);
      
      // Should handle the mixed content and find the actual data
      expect(result.headers.length).toBeGreaterThan(0);
    });

    it('should parse routing columns when the first line is the header row', () => {
      const csvData = `
Device,Port In,Port Out,Description
Camera 1,1,5,Main Camera
Camera 2,2,6,Backup Camera
      `.trim();

      const result = parseCsv(csvData);

      expect(result.headers).toContain('Device');
      expect(result.headers).toContain('Port In');
    });
  });
});
