'use client';

import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { getVideohubModel, createCustomModel } from '@/lib/models';

export interface ModificationPanelProps {
  selectedModel: string;
  detectedModel: { modelKey: string; modelName: string; isAutoDetected: boolean } | null;
  customInputs: string;
  customOutputs: string;
  prependPortNumber: boolean;
  setPrependPortNumber: (v: boolean) => void;
  prependPortToInputLabels: boolean;
  setPrependPortToInputLabels: (v: boolean) => void;
  prependPortToOutputLabels: boolean;
  setPrependPortToOutputLabels: (v: boolean) => void;
  uppercaseStandardize: boolean;
  setUppercaseStandardize: (v: boolean) => void;
  fillEmptyLabels: boolean;
  setFillEmptyLabels: (v: boolean) => void;
  fillEmptyOutputsParallel: boolean;
  setFillEmptyOutputsParallel: (v: boolean) => void;
  fillEmptyOutputsSpecific: boolean;
  setFillEmptyOutputsSpecific: (v: boolean) => void;
  specificInputRoute: string;
  setSpecificInputRoute: (v: string) => void;
  truncateToMaxLength: boolean;
  setTruncateToMaxLength: (v: boolean) => void;
  truncateToSpecificLength: boolean;
  setTruncateToSpecificLength: (v: boolean) => void;
  specificTruncateLength: string;
  setSpecificTruncateLength: (v: string) => void;
  shortenLabels: boolean;
  setShortenLabels: (v: boolean) => void;
  removeVowels: boolean;
  setRemoveVowels: (v: boolean) => void;
  removeDoubleLetters: boolean;
  setRemoveDoubleLetters: (v: boolean) => void;
  removeSpaces: boolean;
  setRemoveSpaces: (v: boolean) => void;
  separateWordsWithHyphens: boolean;
  setSeparateWordsWithHyphens: (v: boolean) => void;
  whitelistWords: string;
  setWhitelistWords: (v: string) => void;
}

function SpecificInputRangeHint({
  selectedModel,
  detectedModel,
  customInputs,
  customOutputs,
  specificInputRoute,
}: Pick<
  ModificationPanelProps,
  'selectedModel' | 'detectedModel' | 'customInputs' | 'customOutputs' | 'specificInputRoute'
>) {
  const effectiveModel = selectedModel || detectedModel?.modelKey || '';
  let model;
  if (effectiveModel === 'custom' || effectiveModel.startsWith('custom-')) {
    const inputs = parseInt(customInputs, 10) || 0;
    const outputs = parseInt(customOutputs, 10) || 0;
    if (inputs > 0 && outputs > 0) {
      model = createCustomModel(inputs, outputs);
    }
  } else if (effectiveModel) {
    model = getVideohubModel(effectiveModel);
  }
  const inputNum = parseInt(specificInputRoute, 10);
  if (model && specificInputRoute && !isNaN(inputNum)) {
    if (inputNum < 1 || inputNum > model.inputs) {
      return <span className="text-xs text-red-600">(Must be 1-{model.inputs})</span>;
    }
  }
  return null;
}

export function ModificationPanel(props: ModificationPanelProps) {
  return (
    <div className="w-1/2 p-2 bg-blue-50 rounded text-sm">
      <p className="font-medium text-blue-800 mb-2">Modifications:</p>
      <div className="space-y-3">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="prepend-port-number"
              checked={props.prependPortNumber}
              onCheckedChange={(checked) => {
                props.setPrependPortNumber(checked === true);
                if (checked) {
                  props.setPrependPortToInputLabels(true);
                  props.setPrependPortToOutputLabels(true);
                } else {
                  props.setPrependPortToInputLabels(false);
                  props.setPrependPortToOutputLabels(false);
                }
              }}
            />
            <Label htmlFor="prepend-port-number" className="text-sm font-normal cursor-pointer">
              Prepend Port Number to Labels
            </Label>
          </div>
          {props.prependPortNumber && (
            <>
              <div className="ml-6 flex items-center space-x-2">
                <Checkbox
                  id="prepend-port-to-input-labels"
                  checked={props.prependPortToInputLabels}
                  onCheckedChange={(checked) => props.setPrependPortToInputLabels(checked === true)}
                />
                <Label htmlFor="prepend-port-to-input-labels" className="text-sm font-normal cursor-pointer">
                  Input Labels
                </Label>
              </div>
              <div className="ml-6 flex items-center space-x-2">
                <Checkbox
                  id="prepend-port-to-output-labels"
                  checked={props.prependPortToOutputLabels}
                  onCheckedChange={(checked) => props.setPrependPortToOutputLabels(checked === true)}
                />
                <Label htmlFor="prepend-port-to-output-labels" className="text-sm font-normal cursor-pointer">
                  Output Labels
                </Label>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="uppercase-standardize"
            checked={props.uppercaseStandardize}
            onCheckedChange={(checked) => props.setUppercaseStandardize(checked === true)}
          />
          <Label htmlFor="uppercase-standardize" className="text-sm font-normal cursor-pointer">
            UPPERCASE Standardize data
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="fill-empty-labels"
            checked={props.fillEmptyLabels}
            onCheckedChange={(checked) => props.setFillEmptyLabels(checked === true)}
          />
          <Label htmlFor="fill-empty-labels" className="text-sm font-normal cursor-pointer">
            Fill in Empty Labels with Default Labels
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="fill-empty-outputs-parallel"
            checked={props.fillEmptyOutputsParallel}
            onCheckedChange={(checked) => {
              props.setFillEmptyOutputsParallel(checked === true);
              if (checked) {
                props.setFillEmptyOutputsSpecific(false);
              }
            }}
          />
          <Label htmlFor="fill-empty-outputs-parallel" className="text-sm font-normal cursor-pointer">
            Fill in Empty Outputs with Parallel Input Routes
          </Label>
        </div>

        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="fill-empty-outputs-specific"
              checked={props.fillEmptyOutputsSpecific}
              onCheckedChange={(checked) => {
                props.setFillEmptyOutputsSpecific(checked === true);
                if (checked) {
                  props.setFillEmptyOutputsParallel(false);
                } else {
                  props.setSpecificInputRoute('');
                }
              }}
            />
            <Label htmlFor="fill-empty-outputs-specific" className="text-sm font-normal cursor-pointer">
              Fill in Empty Outputs with Specific Input Route
            </Label>
          </div>
          {props.fillEmptyOutputsSpecific && (
            <div className="ml-6 flex items-center space-x-2">
              <Label htmlFor="specific-input-route" className="text-xs text-muted-foreground">
                Input Number:
              </Label>
              <Input
                id="specific-input-route"
                type="number"
                min={1}
                value={props.specificInputRoute}
                onChange={(e) => props.setSpecificInputRoute(e.target.value)}
                className="w-20 h-7 text-sm"
                placeholder="1"
              />
              <SpecificInputRangeHint
                selectedModel={props.selectedModel}
                detectedModel={props.detectedModel}
                customInputs={props.customInputs}
                customOutputs={props.customOutputs}
                specificInputRoute={props.specificInputRoute}
              />
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="truncate-to-max-length"
            checked={props.truncateToMaxLength}
            onCheckedChange={(checked) => {
              props.setTruncateToMaxLength(checked === true);
              if (checked) {
                props.setTruncateToSpecificLength(false);
              }
            }}
          />
          <Label htmlFor="truncate-to-max-length" className="text-sm font-normal cursor-pointer">
            Truncate All Text Fields to Max Length
          </Label>
        </div>

        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="truncate-to-specific-length"
              checked={props.truncateToSpecificLength}
              onCheckedChange={(checked) => {
                props.setTruncateToSpecificLength(checked === true);
                if (checked) {
                  props.setTruncateToMaxLength(false);
                }
                if (!checked) props.setSpecificTruncateLength('32');
              }}
            />
            <Label htmlFor="truncate-to-specific-length" className="text-sm font-normal cursor-pointer">
              Truncate All Text Fields to Specific Length
            </Label>
          </div>
          {props.truncateToSpecificLength && (
            <div className="ml-6 flex items-center space-x-2">
              <Label htmlFor="specific-truncate-length" className="text-xs text-muted-foreground">
                Max Characters:
              </Label>
              <Input
                id="specific-truncate-length"
                type="number"
                min={1}
                max={32}
                value={props.specificTruncateLength}
                onChange={(e) => {
                  const val = e.target.value;
                  const num = parseInt(val, 10);
                  if (val === '' || (!isNaN(num) && num >= 1 && num <= 32)) {
                    props.setSpecificTruncateLength(val);
                  }
                }}
                className="w-20 h-7 text-sm"
                placeholder="32"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="shorten-labels"
              checked={props.shortenLabels}
              onCheckedChange={(checked) => props.setShortenLabels(checked === true)}
            />
            <Label htmlFor="shorten-labels" className="text-sm font-normal cursor-pointer">
              Shorten Labels
            </Label>
          </div>
          {props.shortenLabels && (
            <>
              <div className="ml-6 flex items-center space-x-2">
                <Checkbox
                  id="remove-vowels"
                  checked={props.removeVowels}
                  onCheckedChange={(checked) => props.setRemoveVowels(checked === true)}
                />
                <Label htmlFor="remove-vowels" className="text-sm font-normal cursor-pointer">
                  Remove All Vowels
                </Label>
              </div>
              <div className="ml-6 flex items-center space-x-2">
                <Checkbox
                  id="remove-double-letters"
                  checked={props.removeDoubleLetters}
                  onCheckedChange={(checked) => props.setRemoveDoubleLetters(checked === true)}
                />
                <Label htmlFor="remove-double-letters" className="text-sm font-normal cursor-pointer">
                  Remove Double Letters
                </Label>
              </div>
              <div className="ml-6 flex items-center space-x-2">
                <Checkbox
                  id="remove-spaces"
                  checked={props.removeSpaces}
                  onCheckedChange={(checked) => props.setRemoveSpaces(checked === true)}
                />
                <Label htmlFor="remove-spaces" className="text-sm font-normal cursor-pointer">
                  Remove Spaces
                </Label>
              </div>
              <div className="ml-6 flex items-center space-x-2">
                <Checkbox
                  id="separate-words-with-hyphens"
                  checked={props.separateWordsWithHyphens}
                  onCheckedChange={(checked) => props.setSeparateWordsWithHyphens(checked === true)}
                />
                <Label htmlFor="separate-words-with-hyphens" className="text-sm font-normal cursor-pointer">
                  Separate Words with Hyphens
                </Label>
              </div>
              <div className="ml-6 flex flex-col space-y-1">
                <Label htmlFor="whitelist-words" className="text-sm font-normal">
                  Whitelist Words/Phrases to Protect Against Modification
                </Label>
                <Input
                  id="whitelist-words"
                  type="text"
                  placeholder="OP, ATEM, PGM (comma-separated)"
                  value={props.whitelistWords}
                  onChange={(e) => props.setWhitelistWords(e.target.value)}
                  className="text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Comma-separated list. Whole words/phrases will be protected from modifications.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
