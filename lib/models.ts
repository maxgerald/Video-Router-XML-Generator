/**
 * Videohub device models with their input/output specifications
 * These define the valid port ranges for routing validation
 */

export interface VideohubModel {
  key: string;
  name: string;
  inputs: number;
  outputs: number;
  description?: string;
  isCustom?: boolean;
}

export const VIDEOHUB_MODELS: VideohubModel[] = [
  {
    key: "videohub-8x8",
    name: "Videohub 8x8",
    inputs: 8,
    outputs: 8,
    description: "8 inputs, 8 outputs"
  },
  {
    key: "videohub-10x10",
    name: "Videohub 10x10",
    inputs: 10,
    outputs: 10,
    description: "10 inputs, 10 outputs"
  },
  {
    key: "videohub-12x12",
    name: "Videohub 12x12",
    inputs: 12,
    outputs: 12,
    description: "12 inputs, 12 outputs"
  },
  {
    key: "videohub-20x20",
    name: "Videohub 20x20",
    inputs: 20,
    outputs: 20,
    description: "20 inputs, 20 outputs"
  },
  {
    key: "videohub-24x24",
    name: "Videohub 24x24",
    inputs: 24,
    outputs: 24,
    description: "24 inputs, 24 outputs"
  },
  {
    key: "videohub-40x40",
    name: "Videohub 40x40",
    inputs: 40,
    outputs: 40,
    description: "40 inputs, 40 outputs"
  },
  {
    key: "videohub-80x80",
    name: "Videohub 80x80",
    inputs: 80,
    outputs: 80,
    description: "80 inputs, 80 outputs"
  },
  {
    key: "videohub-120x120",
    name: "Videohub 120x120",
    inputs: 120,
    outputs: 120,
    description: "120 inputs, 120 outputs"
  },
  {
    key: "custom",
    name: "Custom Configuration",
    inputs: 0,
    outputs: 0,
    description: "Define custom input/output counts",
    isCustom: true
  }
];

/**
 * Get a Videohub model by its key
 */
export function getVideohubModel(key: string): VideohubModel | undefined {
  return VIDEOHUB_MODELS.find(model => model.key === key);
}

/**
 * Create a custom Videohub model
 */
export function createCustomModel(inputs: number, outputs: number): VideohubModel {
  return {
    key: `custom-${inputs}x${outputs}`,
    name: `Custom Videohub ${inputs}x${outputs}`,
    inputs,
    outputs,
    description: `${inputs} inputs, ${outputs} outputs`,
    isCustom: true
  };
}

/**
 * Validate if a port number is within the valid range for a model
 */
export function validatePortRange(
  port: number, 
  model: VideohubModel, 
  type: 'input' | 'output'
): boolean {
  const maxPort = type === 'input' ? model.inputs : model.outputs;
  return port >= 1 && port <= maxPort;
}
