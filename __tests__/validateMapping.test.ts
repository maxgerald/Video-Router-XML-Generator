import { validateMapping, getRouteSummary } from '@/lib/validateMapping';
import { VIDEOHUB_MODELS, type VideohubModel } from '@/lib/models';

describe('validateMapping', () => {
  const model = VIDEOHUB_MODELS[0]; // Smart Videohub 12x12 (12 inputs, 12 outputs)

  const sampleRows = [
    { input: '1', output: '5', label: 'Camera 1' },
    { input: '2', output: '6', label: 'Camera 2' },
    { input: '3', output: '7', label: 'Graphics' }
  ];

  const validMapping = {
    input: 'input',
    output: 'output',
    label: 'label'
  };

  it('should validate correct mapping', () => {
    const result = validateMapping(sampleRows, validMapping, model);
    
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.validRoutes).toHaveLength(3);
    expect(result.validRoutes[0]).toEqual({
      input: 1,
      output: 5,
      label: 'Camera 1'
    });
  });

  it('should detect missing required columns', () => {
    const invalidMapping = {
      input: '',
      output: 'output',
      label: 'label'
    };

    const result = validateMapping(sampleRows, invalidMapping, model);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Input and Output columns must be selected');
  });

  it('should validate port ranges', () => {
    const invalidRows = [
      { input: '13', output: '5', label: 'Invalid input' }, // Input 13 > 12
      { input: '1', output: '15', label: 'Invalid output' }  // Output 15 > 12
    ];

    const result = validateMapping(invalidRows, validMapping, model);
    
    expect(result.isValid).toBe(false);
    expect(result.errors.some(error => error.includes('Input port 13 is out of range'))).toBe(true);
    expect(result.errors.some(error => error.includes('Output port 15 is out of range'))).toBe(true);
  });

  it('should detect duplicate routes', () => {
    const duplicateRows = [
      { input: '1', output: '5', label: 'Route 1' },
      { input: '1', output: '5', label: 'Route 2' }
    ];

    const result = validateMapping(duplicateRows, validMapping, model);
    
    expect(result.isValid).toBe(true); // Validation passes but warns about duplicates
    expect(result.warnings).toContain('Row 2: Duplicate route 1->5 detected');
  });

  it('should handle invalid data types', () => {
    const invalidRows = [
      { input: 'abc', output: '5', label: 'Invalid' },
      { input: '1', output: 'xyz', label: 'Invalid' }
    ];

    const result = validateMapping(invalidRows, validMapping, model);
    
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('should skip empty rows', () => {
    const rowsWithEmpty = [
      { input: '1', output: '5', label: 'Valid' },
      { input: '', output: '', label: '' }, // Empty row
      { input: '2', output: '6', label: 'Valid 2' }
    ];

    const result = validateMapping(rowsWithEmpty, validMapping, model);
    
    expect(result.isValid).toBe(true);
    expect(result.validRoutes).toHaveLength(2);
  });

  it('should handle optional label column', () => {
    const rowsWithoutLabels = [
      { input: '1', output: '5' },
      { input: '2', output: '6' }
    ];

    const mappingWithoutLabel = {
      input: 'input',
      output: 'output'
    };

    const result = validateMapping(rowsWithoutLabels, mappingWithoutLabel, model);
    
    expect(result.isValid).toBe(true);
    expect(result.validRoutes).toHaveLength(2);
    expect(result.validRoutes[0].label).toBe('Route 1->5'); // Auto-generated label
  });

  it('should allow the same input on multiple outputs without warning', () => {
    const rowsWithReusedInputs = [
      { input: '1', output: '5', label: 'Route 1' },
      { input: '1', output: '6', label: 'Route 2' },
    ];

    const result = validateMapping(rowsWithReusedInputs, validMapping, model);

    expect(result.isValid).toBe(true);
    expect(result.validRoutes).toHaveLength(2);
    expect(result.warnings).toEqual([]);
  });

  describe('port range limits (E7 / T7.06)', () => {
    const model8: VideohubModel = VIDEOHUB_MODELS.find((m) => m.key === 'videohub-8x8')!;

    it('rejects input port above model inputs', () => {
      const rows = [{ input: '9', output: '1', label: 'x' }];
      const result = validateMapping(rows, validMapping, model8);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes('out of range') && e.includes('Input'))).toBe(true);
      expect(result.validRoutes).toHaveLength(0);
    });

    it('rejects output port above model outputs', () => {
      const rows = [{ input: '1', output: '9', label: 'x' }];
      const result = validateMapping(rows, validMapping, model8);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes('out of range') && e.includes('Output'))).toBe(true);
    });
  });
});

describe('getRouteSummary', () => {
  it('should calculate correct summary for valid routes', () => {
    const routes = [
      { input: 1, output: 5, label: 'Route 1' },
      { input: 3, output: 2, label: 'Route 2' },
      { input: 5, output: 8, label: 'Route 3' }
    ];

    const summary = getRouteSummary(routes);
    
    expect(summary.count).toBe(3);
    expect(summary.minInput).toBe(1);
    expect(summary.maxInput).toBe(5);
    expect(summary.minOutput).toBe(2);
    expect(summary.maxOutput).toBe(8);
    expect(summary.uniqueInputs).toBe(3);
    expect(summary.uniqueOutputs).toBe(3);
  });

  it('should handle empty routes', () => {
    const summary = getRouteSummary([]);
    
    expect(summary.count).toBe(0);
    expect(summary.minInput).toBe(0);
    expect(summary.maxInput).toBe(0);
    expect(summary.minOutput).toBe(0);
    expect(summary.maxOutput).toBe(0);
    expect(summary.uniqueInputs).toBe(0);
    expect(summary.uniqueOutputs).toBe(0);
  });

  it('should detect unique port counts correctly', () => {
    const routes = [
      { input: 1, output: 5, label: 'Route 1' },
      { input: 1, output: 6, label: 'Route 2' }, // Reused input
      { input: 2, output: 5, label: 'Route 3' }  // Reused output
    ];

    const summary = getRouteSummary(routes);
    
    expect(summary.count).toBe(3);
    expect(summary.uniqueInputs).toBe(2); // Only inputs 1 and 2
    expect(summary.uniqueOutputs).toBe(2); // Only outputs 5 and 6
  });
});
