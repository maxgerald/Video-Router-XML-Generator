import { z } from 'zod';
import { VideohubModel, validatePortRange } from './models';

/**
 * Schema for validating route data
 */
export const RouteSchema = z.object({
  input: z.union([z.string(), z.number()]).transform((val) => {
    const num = typeof val === 'string' ? parseInt(val, 10) : val;
    if (isNaN(num)) {
      throw new Error('Input must be a valid number');
    }
    return num;
  }),
  output: z.union([z.string(), z.number()]).transform((val) => {
    const num = typeof val === 'string' ? parseInt(val, 10) : val;
    if (isNaN(num)) {
      throw new Error('Output must be a valid number');
    }
    return num;
  }),
  label: z.string().optional()
});

/**
 * Validation result for route data
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  validRoutes: Array<{
    input: number;
    output: number;
    label?: string;
  }>;
}

/**
 * Validate mapped route data against a Videohub model
 */
export function validateMapping(
  rows: Array<Record<string, string>>,
  mapping: {
    input: string;
    output: string;
    label?: string;
  },
  model: VideohubModel,
  isOneToOneMapping: boolean = false
): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    validRoutes: []
  };

  if (!mapping.input || !mapping.output) {
    result.isValid = false;
    result.errors.push('Input and Output columns must be selected');
    return result;
  }

  const processedRows = new Set<string>(); // Track duplicate routes

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    // Use originalRow if available (from parsed routes), otherwise use array index + 1
    const rowNum = (row as any).originalRow || (i + 1);

    // Skip empty rows
    const inputValue = row[mapping.input]?.trim();
    const outputValue = row[mapping.output]?.trim();
    
    if (!inputValue && !outputValue) {
      continue; // Skip completely empty rows
    }

    try {
      // Validate and transform the route data
      const routeData = RouteSchema.parse({
        input: inputValue,
        output: outputValue,
        label: mapping.label ? row[mapping.label]?.trim() : undefined
      });

      // Check port ranges - track if THIS route is valid
      let routeValid = true;
      // For square models, use the same range for both inputs and outputs in error messages
      const maxPorts = Math.max(model.inputs, model.outputs);
      const inputRange = model.inputs === model.outputs ? maxPorts : model.inputs;
      const outputRange = model.inputs === model.outputs ? maxPorts : model.outputs;
      
      if (!validatePortRange(routeData.input, model, 'input')) {
        result.errors.push(
          `Row ${rowNum}: Input port ${routeData.input} is out of range (1-${inputRange})`
        );
        result.isValid = false;
        routeValid = false;
      }

      if (!validatePortRange(routeData.output, model, 'output')) {
        result.errors.push(
          `Row ${rowNum}: Output port ${routeData.output} is out of range (1-${outputRange})`
        );
        result.isValid = false;
        routeValid = false;
      }

      // Check for duplicate routes
      // Only warn if it's not a 1-to-1 mapping (where duplicates are expected/acceptable)
      const routeKey = `${routeData.input}->${routeData.output}`;
      if (processedRows.has(routeKey)) {
        // Only warn about duplicates if they're actual conflicts (not from 1-to-1 default mapping)
        if (!isOneToOneMapping) {
          result.warnings.push(
            `Row ${rowNum}: Duplicate route ${routeKey} detected`
          );
        }
      } else {
        processedRows.add(routeKey);
      }

      // Add to valid routes if THIS route is valid (even if other routes have errors)
      if (routeValid) {
        result.validRoutes.push({
          input: routeData.input,
          output: routeData.output,
          label: routeData.label || `Route ${routeData.input}->${routeData.output}`
        });
      }

    } catch (error) {
      if (error instanceof z.ZodError) {
        result.errors.push(
          `Row ${rowNum}: ${error.errors.map(e => e.message).join(', ')}`
        );
      } else {
        result.errors.push(
          `Row ${rowNum}: ${error instanceof Error ? error.message : 'Unknown validation error'}`
        );
      }
      result.isValid = false;
    }
  }

  // Summary warnings
  if (result.validRoutes.length === 0 && rows.length > 0) {
    result.warnings.push('No valid routes found in the data');
  }

  // Removed warnings about ports being used multiple times - this is normal and not a problem
  // Multiple routes can use the same input or output port (e.g., one input feeding multiple outputs)

  return result;
}

/**
 * Get summary statistics for validated routes
 */
export function getRouteSummary(routes: Array<{ input: number; output: number; label?: string }>) {
  if (routes.length === 0) {
    return {
      count: 0,
      minInput: 0,
      maxInput: 0,
      minOutput: 0,
      maxOutput: 0,
      uniqueInputs: 0,
      uniqueOutputs: 0
    };
  }

  const inputs = routes.map(r => r.input);
  const outputs = routes.map(r => r.output);

  return {
    count: routes.length,
    minInput: Math.min(...inputs),
    maxInput: Math.max(...inputs),
    minOutput: Math.min(...outputs),
    maxOutput: Math.max(...outputs),
    uniqueInputs: new Set(inputs).size,
    uniqueOutputs: new Set(outputs).size
  };
}
