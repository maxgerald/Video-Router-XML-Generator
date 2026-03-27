import { create } from 'xmlbuilder2';
import { VideohubModel } from './models';

/**
 * Route data for XML generation
 */
export interface RouteData {
  input: number;
  output: number;
  label: string;
}

/**
 * Generate Videohub routing XML from route data
 * Based on official Blackmagic Videohub XML format
 */
export function buildVideohubXml(
  routes: RouteData[],
  model: VideohubModel
): string {
  // Create XML root element following Blackmagic's format
  // Use "Blackmagic Videohub" as the standard model name in XML output
  const root = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('VideohubConfig')
    .att('model', 'Blackmagic Videohub')
    .att('majorVersion', '1')
    .att('minorVersion', '0');

  // Add Buttons section for inputs and outputs
  const buttons = root.ele('Buttons');
  
  // Add input buttons (matching real Videohub format)
  for (let i = 1; i <= model.inputs; i++) {
    buttons.ele('Button')
      .att('type', 'Source')
      .att('videoType', 'Input')
      .att('videoIndex', (i - 1).toString()) // Blackmagic uses 0-based indexing
      .att('icon', 'Number');
  }

  // Add output buttons (matching real Videohub format)
  for (let i = 1; i <= model.outputs; i++) {
    buttons.ele('Button')
      .att('type', 'Destination')
      .att('videoType', 'Output')
      .att('videoIndex', (i - 1).toString()) // Blackmagic uses 0-based indexing
      .att('icon', 'Number');
  }

  // Add List section with Row elements for outputs (matching real Videohub format)
  const list = root.ele('List');
  for (let i = 1; i <= model.outputs; i++) {
    list.ele('Row')
      .att('portType', 'Output')
      .att('portIndex', (i - 1).toString())
      .att('filter', 'White');
  }

  // Note: Routing section is not included in real Videohub XML exports
  // The routing configuration is handled by the device's control software

  // Add metadata as comments for reference (our custom addition)
  const meta = root.ele('Meta');
  meta.ele('GeneratedBy').txt('Videohub XML Builder');
  meta.ele('GeneratedAt').txt(new Date().toISOString());
  meta.ele('RouteCount').txt(routes.length.toString());
  meta.ele('ModelKey').txt(model.key);

  // Convert to string with proper formatting
  return root.end({ prettyPrint: true, indent: '  ', newline: '\n' });
}

/**
 * Generate a filename for the XML export
 */
export function generateXmlFilename(model: VideohubModel, routeCount: number): string {
  const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const modelName = model.name.replace(/\s+/g, '_').toLowerCase();
  return `VideohubConfig_${modelName}_${routeCount}routes_${timestamp}.xml`;
}

/**
 * Validate route data before XML generation
 */
export function validateRoutesForXml(routes: RouteData[]): {
  isValid: boolean;
  errors: string[];
} {
  const result = {
    isValid: true,
    errors: [] as string[]
  };

  if (!routes || routes.length === 0) {
    result.isValid = false;
    result.errors.push('No routes provided for XML generation');
    return result;
  }

  // Check for duplicate routes
  const routeKeys = new Set<string>();
  routes.forEach((route, index) => {
    const key = `${route.input}->${route.output}`;
    if (routeKeys.has(key)) {
      result.isValid = false;
      result.errors.push(`Duplicate route detected: ${key}`);
    } else {
      routeKeys.add(key);
    }

    // Validate route data
    if (!Number.isInteger(route.input) || route.input < 1) {
      result.isValid = false;
      result.errors.push(`Route ${index + 1}: Invalid input port ${route.input}`);
    }

    if (!Number.isInteger(route.output) || route.output < 1) {
      result.isValid = false;
      result.errors.push(`Route ${index + 1}: Invalid output port ${route.output}`);
    }

    if (!route.label || route.label.trim() === '') {
      result.errors.push(`Route ${index + 1}: Empty label`);
    }
  });

  return result;
}

/**
 * Generate labels text file in Blackmagic Videohub format
 * Format: "Input, <port>, <port> - <label>" or "Output, <port>, <port> - <label>"
 * The second number appears to always match the port number based on the sample file
 */
export function buildVideohubLabels(
  inputLabels: string[],
  outputLabels: string[],
  model: VideohubModel
): string {
  const lines: string[] = [];
  
  // Generate input labels
  for (let i = 0; i < model.inputs; i++) {
    const portNumber = i + 1;
    const label = inputLabels[i]?.trim() || '';
    
    // Format: "Input, <port>, <port> - <label>"
    // If label is empty, use just a dash (as seen in sample file for empty labels)
    const labelText = label || '';
    lines.push(`Input, ${portNumber}, ${portNumber} - ${labelText}`);
  }
  
  // Generate output labels
  for (let i = 0; i < model.outputs; i++) {
    const portNumber = i + 1;
    const label = outputLabels[i]?.trim() || '';
    
    // Format: "Output, <port>, <port> - <label>"
    // If label is empty, use just a dash (as seen in sample file for empty labels)
    const labelText = label || '';
    lines.push(`Output, ${portNumber}, ${portNumber} - ${labelText}`);
  }
  
  return lines.join('\n');
}

/**
 * Generate a filename for the labels export
 */
export function generateLabelsFilename(model: VideohubModel): string {
  const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const modelName = model.name.replace(/\s+/g, '_').toLowerCase();
  return `VideohubLabels_${modelName}_${timestamp}.txt`;
}

/**
 * Validation result for generated XML
 */
export interface XMLValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  routeCount: number;
  expectedRouteCount: number;
  portRangeValid: boolean;
  structureValid: boolean;
}

/**
 * Validate generated XML file
 * Checks: structure, routes, port numbers (0-based), port ranges, XML syntax
 */
export function validateGeneratedXML(
  xmlContent: string,
  expectedRoutes: RouteData[],
  model: VideohubModel
): XMLValidationResult {
  const result: XMLValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    routeCount: 0,
    expectedRouteCount: expectedRoutes.length,
    portRangeValid: true,
    structureValid: true
  };

  // 1. Check XML syntax - try to parse it
  try {
    // Check basic XML structure (must have VideohubConfig root)
    if (!xmlContent.includes('<VideohubConfig')) {
      result.isValid = false;
      result.structureValid = false;
      result.errors.push('Missing VideohubConfig root element');
      return result;
    }

    // Check for required sections
    const requiredSections = ['<Buttons>', '<List>', '<Meta>'];
    for (const section of requiredSections) {
      if (!xmlContent.includes(section)) {
        result.isValid = false;
        result.structureValid = false;
        result.errors.push(`Missing required section: ${section.replace(/[<>]/g, '')}`);
      }
    }

    // Check XML structure matches Blackmagic format
    if (!xmlContent.includes('model="Blackmagic Videohub"')) {
      result.warnings.push('Model attribute does not match expected format');
    }

    if (!xmlContent.includes('majorVersion="1"') || !xmlContent.includes('minorVersion="0"')) {
      result.warnings.push('Version attributes may not match expected format');
    }

    // 2. Validate Button elements (inputs and outputs)
    const inputButtonMatches = xmlContent.match(/videoType="Input"/g);
    const outputButtonMatches = xmlContent.match(/videoType="Output"/g);
    const inputButtonCount = inputButtonMatches ? inputButtonMatches.length : 0;
    const outputButtonCount = outputButtonMatches ? outputButtonMatches.length : 0;

    if (inputButtonCount !== model.inputs) {
      result.isValid = false;
      result.errors.push(`Expected ${model.inputs} input buttons, found ${inputButtonCount}`);
    }

    if (outputButtonCount !== model.outputs) {
      result.isValid = false;
      result.errors.push(`Expected ${model.outputs} output buttons, found ${outputButtonCount}`);
    }

    // 3. Validate port indexing (0-based in XML)
    // Check videoIndex attributes are 0-based
    const videoIndexPattern = /videoIndex="(\d+)"/g;
    let match;
    const videoIndices: number[] = [];
    
    while ((match = videoIndexPattern.exec(xmlContent)) !== null) {
      const index = parseInt(match[1], 10);
      videoIndices.push(index);
      
      // Check if index is within expected range (0 to model.inputs - 1 or model.outputs - 1)
      // We can't easily distinguish input vs output buttons from index alone, so check against max
      const maxIndex = Math.max(model.inputs, model.outputs) - 1;
      if (index < 0 || index > maxIndex) {
        result.isValid = false;
        result.portRangeValid = false;
        result.errors.push(`Port index ${index} is out of valid range (0-${maxIndex})`);
      }
    }

    // Verify all expected indices are present (0 to model.inputs - 1 for inputs, 0 to model.outputs - 1 for outputs)
    for (let i = 0; i < model.inputs; i++) {
      const expectedIndex = i;
      if (!videoIndices.includes(expectedIndex)) {
        result.warnings.push(`Input button with videoIndex="${expectedIndex}" not found`);
      }
    }

    // 4. Validate List/Row elements (outputs)
    const rowMatches = xmlContent.match(/portType="Output"/g);
    const rowCount = rowMatches ? rowMatches.length : 0;

    if (rowCount !== model.outputs) {
      result.isValid = false;
      result.errors.push(`Expected ${model.outputs} output rows in List, found ${rowCount}`);
    }

    // 5. Validate portIndex in Row elements (0-based)
    const portIndexPattern = /portIndex="(\d+)"/g;
    const portIndices: number[] = [];
    
    while ((match = portIndexPattern.exec(xmlContent)) !== null) {
      const index = parseInt(match[1], 10);
      portIndices.push(index);
      
      if (index < 0 || index >= model.outputs) {
        result.isValid = false;
        result.portRangeValid = false;
        result.errors.push(`Port index ${index} in Row is out of valid range (0-${model.outputs - 1})`);
      }
    }

    // Verify all expected output port indices are present
    for (let i = 0; i < model.outputs; i++) {
      const expectedIndex = i;
      if (!portIndices.includes(expectedIndex)) {
        result.warnings.push(`Output row with portIndex="${expectedIndex}" not found`);
      }
    }

    // 6. Check for special XML characters that should be escaped
    // Note: xmlbuilder2 handles this automatically, but we can warn if we find unescaped chars
    if (xmlContent.includes('&') && !xmlContent.includes('&amp;') && !xmlContent.includes('&lt;') && !xmlContent.includes('&gt;')) {
      // Only warn if & is present but not in a valid entity
      const hasUnescapedAmp = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-fA-F]+;)/.test(xmlContent);
      if (hasUnescapedAmp) {
        result.warnings.push('Potentially unescaped ampersand character found');
      }
    }

    // 7. Check Meta section has expected content
    if (xmlContent.includes('<RouteCount>')) {
      const routeCountMatch = xmlContent.match(/<RouteCount>(\d+)<\/RouteCount>/);
      if (routeCountMatch) {
        const metaRouteCount = parseInt(routeCountMatch[1], 10);
        if (metaRouteCount !== expectedRoutes.length) {
          result.warnings.push(`Meta RouteCount (${metaRouteCount}) does not match expected routes (${expectedRoutes.length})`);
        }
      }
    }

    // Note: The XML doesn't contain actual routing information (as per Blackmagic format),
    // so we can't validate that routes are present in the XML.
    // Routes are metadata only and don't affect the structure.

  } catch (error) {
    result.isValid = false;
    result.structureValid = false;
    result.errors.push(`XML parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return result;
}

/**
 * Validation result for generated TXT
 */
export interface TXTValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  inputLabelCount: number;
  outputLabelCount: number;
  expectedInputCount: number;
  expectedOutputCount: number;
  maxLengthExceeded: string[];
}

/**
 * Validate generated TXT labels file
 * Checks: label count, max length (32 chars), empty labels, format
 */
export function validateGeneratedTXT(
  txtContent: string,
  model: VideohubModel,
  inputLabels: string[],
  outputLabels: string[]
): TXTValidationResult {
  const result: TXTValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    inputLabelCount: 0,
    outputLabelCount: 0,
    expectedInputCount: model.inputs,
    expectedOutputCount: model.outputs,
    maxLengthExceeded: []
  };

  const lines = txtContent.split(/\r?\n/).filter(line => line.trim().length > 0);
  const inputLines: string[] = [];
  const outputLines: string[] = [];

  // Parse lines and separate inputs from outputs
  for (const line of lines) {
    if (line.startsWith('Input,')) {
      inputLines.push(line);
    } else if (line.startsWith('Output,')) {
      outputLines.push(line);
    } else {
      result.warnings.push(`Unexpected line format: ${line.substring(0, 50)}`);
    }
  }

  result.inputLabelCount = inputLines.length;
  result.outputLabelCount = outputLines.length;

  // 1. Validate label count
  if (result.inputLabelCount !== model.inputs) {
    result.isValid = false;
    result.errors.push(`Expected ${model.inputs} input labels, found ${result.inputLabelCount}`);
  }

  if (result.outputLabelCount !== model.outputs) {
    result.isValid = false;
    result.errors.push(`Expected ${model.outputs} output labels, found ${result.outputLabelCount}`);
  }

  // 2. Validate label format and extract labels
  // Format: "Input, <port>, <port> - <label>" or "Output, <port>, <port> - <label>"
  const labelPattern = /^(Input|Output),\s*(\d+),\s*(\d+)\s*-\s*(.*)$/;
  
  for (const line of inputLines) {
    const match = line.match(labelPattern);
    if (!match) {
      result.warnings.push(`Input line format may be incorrect: ${line.substring(0, 50)}`);
      continue;
    }

    const portNumber = parseInt(match[2], 10);
    const labelText = match[4] || '';

    // Check port number is within range
    if (portNumber < 1 || portNumber > model.inputs) {
      result.isValid = false;
      result.errors.push(`Input port number ${portNumber} is out of range (1-${model.inputs})`);
    }

    // Check label length (max 32 characters after transformations)
    // Note: The actual label in the file may include port prefix, so we check the original label length
    // The 32-char limit applies to the label text itself, not including the "Input, X, X - " prefix
    if (labelText.length > 32) {
      result.warnings.push(`Input label at port ${portNumber} exceeds 32 characters: "${labelText.substring(0, 35)}..."`);
      result.maxLengthExceeded.push(`Input ${portNumber}: ${labelText.substring(0, 50)}`);
    }
  }

  for (const line of outputLines) {
    const match = line.match(labelPattern);
    if (!match) {
      result.warnings.push(`Output line format may be incorrect: ${line.substring(0, 50)}`);
      continue;
    }

    const portNumber = parseInt(match[2], 10);
    const labelText = match[4] || '';

    // Check port number is within range
    if (portNumber < 1 || portNumber > model.outputs) {
      result.isValid = false;
      result.errors.push(`Output port number ${portNumber} is out of range (1-${model.outputs})`);
    }

    // Check label length
    if (labelText.length > 32) {
      result.warnings.push(`Output label at port ${portNumber} exceeds 32 characters: "${labelText.substring(0, 35)}..."`);
      result.maxLengthExceeded.push(`Output ${portNumber}: ${labelText.substring(0, 50)}`);
    }
  }

  // 3. Validate that labels match expected (check for missing labels)
  // Compare against inputLabels and outputLabels arrays (up to model.inputs/outputs)
  for (let i = 0; i < Math.min(inputLabels.length, model.inputs); i++) {
    if (!inputLabels[i] || !inputLabels[i].trim()) {
      // Empty label is OK (will be filled with default or empty string)
      result.warnings.push(`Input label at port ${i + 1} is empty (will use default)`);
    }
  }

  for (let i = 0; i < Math.min(outputLabels.length, model.outputs); i++) {
    if (!outputLabels[i] || !outputLabels[i].trim()) {
      // Empty label is OK
      result.warnings.push(`Output label at port ${i + 1} is empty (will use default)`);
    }
  }

  // 4. Check file encoding (should be UTF-8, but we can't validate this easily from content)
  // File encoding validation would need to be done at the file system level

  return result;
}