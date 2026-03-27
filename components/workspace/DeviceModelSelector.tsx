'use client';

import React from 'react';
import { Info, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { VIDEOHUB_MODELS, getVideohubModel, createCustomModel } from '@/lib/models';
import type { BundledExampleId } from '@/lib/bundledExamples';

export interface DeviceModelSelectorProps {
  exampleSelectKey: number;
  onLoadExample: (id: BundledExampleId) => void;
  selectedModel: string;
  onSelectModel: (modelKey: string) => void;
  customInputs: string;
  customOutputs: string;
  onCustomInputsChange: (value: string) => void;
  onCustomOutputsChange: (value: string) => void;
  detectedModel: { modelKey: string; modelName: string; isAutoDetected: boolean } | null;
  /** From parsed routes: max input port number, or 0 if no routes */
  parsedMaxInputPort: number;
  /** From parsed routes: max output port number, or 0 if no routes */
  parsedMaxOutputPort: number;
  inputLabelCount: number;
  outputLabelCount: number;
}

export function DeviceModelSelector({
  exampleSelectKey,
  onLoadExample,
  selectedModel,
  onSelectModel,
  customInputs,
  customOutputs,
  onCustomInputsChange,
  onCustomOutputsChange,
  detectedModel,
  parsedMaxInputPort,
  parsedMaxOutputPort,
  inputLabelCount,
  outputLabelCount,
}: DeviceModelSelectorProps) {
  const effectiveModel = selectedModel || detectedModel?.modelKey || '';
  const isAutoDetected = !selectedModel && Boolean(detectedModel?.isAutoDetected);

  return (
    <Card>
      <CardHeader className="py-1.5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:flex-wrap gap-3 items-start lg:items-center">
            <CardTitle className="text-base mb-0 lg:mr-2">Device Selection</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
              <Label htmlFor="load-example-select" className="sr-only">
                Load example data
              </Label>
              <Select key={exampleSelectKey} onValueChange={(value) => onLoadExample(value as BundledExampleId)}>
                <SelectTrigger id="load-example-select" className="w-[240px]" aria-label="Load example data">
                  <SelectValue placeholder="Load example…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="8x8">Studio 8×8</SelectItem>
                  <SelectItem value="12x12">Mid-size 12×12</SelectItem>
                  <SelectItem value="40x40">Large 40×40</SelectItem>
                  <SelectItem value="blank">Blank row</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedModel || ''} onValueChange={onSelectModel}>
                <SelectTrigger id="model" className="w-[280px]">
                  <SelectValue placeholder="Select model or paste data to auto-detect" />
                </SelectTrigger>
                <SelectContent>
                  {VIDEOHUB_MODELS.map((model) => (
                    <SelectItem key={model.key} value={model.key}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-0">
            Select your Videohub model, or paste data to auto-detect. The input fields below will expand to match the model size.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {selectedModel === 'custom' && (
          <div className="flex gap-4 items-center mb-3">
            <div className="w-32">
              <Label htmlFor="custom-inputs" className="text-sm">
                Input Count
              </Label>
              <Input
                id="custom-inputs"
                type="number"
                min={1}
                value={customInputs}
                onChange={(e) => onCustomInputsChange(e.target.value)}
                placeholder="e.g., 16"
                className="mt-1.5"
              />
            </div>
            <div className="w-32">
              <Label htmlFor="custom-outputs" className="text-sm">
                Output Count
              </Label>
              <Input
                id="custom-outputs"
                type="number"
                min={1}
                value={customOutputs}
                onChange={(e) => onCustomOutputsChange(e.target.value)}
                placeholder="e.g., 16"
                className="mt-1.5"
              />
            </div>
          </div>
        )}

        {effectiveModel && isAutoDetected ? (
          (() => {
            const maxInput = parsedMaxInputPort > 0 ? parsedMaxInputPort : inputLabelCount;
            const maxOutput = parsedMaxOutputPort > 0 ? parsedMaxOutputPort : outputLabelCount;
            const model =
              effectiveModel === 'custom' || effectiveModel.startsWith('custom-')
                ? createCustomModel(maxInput || parseInt(customInputs, 10) || 0, maxOutput || parseInt(customOutputs, 10) || 0)
                : getVideohubModel(effectiveModel);

            return (
              <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900 dark:text-blue-100">
                      Auto-detected Model: {model?.name || detectedModel?.modelName}
                    </p>
                    <p className="text-blue-700 dark:text-blue-300 mt-1">
                      Based on your data, the app assumes you&apos;re using a{' '}
                      <strong>{model?.name || detectedModel?.modelName}</strong>. You can change this selection above if needed.
                    </p>
                  </div>
                </div>
              </div>
            );
          })()
        ) : effectiveModel && selectedModel ? (
          (() => {
            const model =
              effectiveModel === 'custom' || effectiveModel.startsWith('custom-')
                ? createCustomModel(parseInt(customInputs, 10) || 0, parseInt(customOutputs, 10) || 0)
                : getVideohubModel(effectiveModel);

            if (!model) return null;

            return (
              <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-green-900 dark:text-green-100">Using Model: {model.name}</p>
                  </div>
                </div>
              </div>
            );
          })()
        ) : null}
      </CardContent>
    </Card>
  );
}
