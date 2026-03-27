'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { VIDEOHUB_MODELS, getVideohubModel, createCustomModel } from '@/lib/models';
import { validateMapping } from '@/lib/validateMapping';
import type { ColumnMapping } from '@/components/ImportMappingModal';
import { getBundledExample, type BundledExampleId } from '@/lib/bundledExamples';
import { useDebounce } from '@/hooks/useDebounce';
import { useFileImport } from '@/hooks/useFileImport';
import { generateDefaultLabels } from '@/lib/generateDefaultLabels';
import { parseThreeColumns } from '@/lib/parsing/threeColumnParser';
import { extractNumber } from '@/lib/parsing/numberExtraction';
import { isBroadcastIdentifier } from '@/lib/parsing/broadcastIdentifiers';
import { buildVideohubXmlFromRoutes } from '@/lib/videohubXmlFromRoutes';
import { validateGeneratedXML } from '@/lib/buildVideohubXml';
import { validateBeforeDownload } from '@/lib/preDownloadValidation';
import { isDefaultGridLabel } from '@/lib/gridDefaultLabels';
import {
  applyVideohubTextTransformations,
  removeDoubleLettersFromText,
  removeVowelsFromText,
  separateWordsWithHyphensFromText,
  withPrependedPortIndex,
} from '@/lib/labelTextTransforms';


const FIRST_VISIT_STORAGE_KEY = 'videohub-first-visit-dismissed';

export function useVideohubWorkspace() {
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [customInputs, setCustomInputs] = useState<string>('');
  const [customOutputs, setCustomOutputs] = useState<string>('');
  const [shouldAutoDetect, setShouldAutoDetect] = useState(true); // Only auto-detect on paste, not on edits
  
  // Three column inputs
  const [inputLabels, setInputLabels] = useState<string[]>([]);
  const [outputLabels, setOutputLabels] = useState<string[]>([]);
  const [signalRoutes, setSignalRoutes] = useState<string[]>([]);
  
  // Row count management
  const [rowCount, setRowCount] = useState(6);
  const maxRows = 496;
  
  const [error, setError] = useState<string | null>(null);
  const [showImportTemplateHelp, setShowImportTemplateHelp] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [importMappingOpen, setImportMappingOpen] = useState(false);
  const [importPayload, setImportPayload] = useState<{
    headers: string[];
    rows: Array<Record<string, string>>;
  } | null>(null);
  const [validation, setValidation] = useState<any>(null);
  const [parsedRoutes, setParsedRoutes] = useState<Array<{ input: number; output: number; label: string; inputLabel: string; outputLabel: string }>>([]);
  const [parsedRoutesWithCustomFlag, setParsedRoutesWithCustomFlag] = useState<Array<{ input: number; output: number; label: string; originalRow: number; isCustom: boolean }>>([]);
  const [unmatchedRoutes, setUnmatchedRoutes] = useState<Array<{ signalRoute: string; outputLabel: string; originalRow: number; closestMatches: Array<{ label: string; similarity: number }> }>>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [isPreparedOutputOpen, setIsPreparedOutputOpen] = useState(false);
  const downloadsRef = useRef<HTMLDivElement | null>(null);
  const lastAutoMinimizedRef = useRef<string | null>(null);
  const signalTextareaRefs = useRef<Map<number, HTMLTextAreaElement>>(new Map());
  const [suggestionAppliedRow, setSuggestionAppliedRow] = useState<number | null>(null);
  
  // Autocomplete state
  const [autocompleteRow, setAutocompleteRow] = useState<number | null>(null);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(0);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  
  // Multi-cell selection state
  const [selectionStart, setSelectionStart] = useState<{ row: number; col: 'input' | 'output' | 'signal' } | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<{ row: number; col: 'input' | 'output' | 'signal' } | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);

  const [exampleSelectKey, setExampleSelectKey] = useState(0);
  const [showFirstVisitHint, setShowFirstVisitHint] = useState(false);
  const [isPasteHelpOpen, setIsPasteHelpOpen] = useState(false);
  const [isQuickHelpOpen, setIsQuickHelpOpen] = useState(false);

  const [prependPortNumber, setPrependPortNumber] = useState(false);
  const [prependPortToInputLabels, setPrependPortToInputLabels] = useState(false);
  const [prependPortToOutputLabels, setPrependPortToOutputLabels] = useState(false);
  const [uppercaseStandardize, setUppercaseStandardize] = useState(false);
  const [fillEmptyLabels, setFillEmptyLabels] = useState(true);
  const [fillEmptyOutputsParallel, setFillEmptyOutputsParallel] = useState(true);
  const [fillEmptyOutputsSpecific, setFillEmptyOutputsSpecific] = useState(false);
  const [specificInputRoute, setSpecificInputRoute] = useState<string>('');
  const [truncateToMaxLength, setTruncateToMaxLength] = useState(true);
  const [truncateToSpecificLength, setTruncateToSpecificLength] = useState(false);
  const [specificTruncateLength, setSpecificTruncateLength] = useState<string>('32');
  const [shortenLabels, setShortenLabels] = useState(false);
  const [removeVowels, setRemoveVowels] = useState(false);
  const [removeDoubleLetters, setRemoveDoubleLetters] = useState(false);
  const [removeSpaces, setRemoveSpaces] = useState(false);
  const [separateWordsWithHyphens, setSeparateWordsWithHyphens] = useState(false);
  const [whitelistWords, setWhitelistWords] = useState<string>('');

  // Update row count based on model selection
  // Don't truncate existing data - only expand if needed
  useEffect(() => {
    if (selectedModel && selectedModel !== 'custom') {
      const model = getVideohubModel(selectedModel);
      if (model) {
        const modelRows = Math.max(model.inputs, model.outputs);
        // Update rowCount to be at least the model size, but don't limit it if user has more data
        setRowCount(prev => Math.max(prev, Math.max(6, modelRows)));
        
        // Generate default labels if columns are empty or shorter
        // But never truncate existing data - preserve all pasted data
        if (inputLabels.length < modelRows) {
          const defaults = generateDefaultLabels(modelRows, 'Input');
          setInputLabels(prev => {
            const newLabels = [...prev];
            defaults.forEach((label, idx) => {
              if (idx >= newLabels.length || !newLabels[idx]?.trim()) {
                newLabels[idx] = label;
              }
            });
            // Don't slice - preserve all existing data
            return newLabels;
          });
        }
        if (outputLabels.length < modelRows) {
          const defaults = generateDefaultLabels(modelRows, 'Output');
          setOutputLabels(prev => {
            const newLabels = [...prev];
            defaults.forEach((label, idx) => {
              if (idx >= newLabels.length || !newLabels[idx]?.trim()) {
                newLabels[idx] = label;
              }
            });
            // Don't slice - preserve all existing data
            return newLabels;
          });
        }
      }
    } else if (selectedModel === 'custom') {
      const inputs = parseInt(customInputs) || 0;
      const outputs = parseInt(customOutputs) || 0;
      if (inputs > 0 || outputs > 0) {
        const modelRows = Math.max(inputs, outputs);
        setRowCount(prev => Math.max(prev, Math.max(6, modelRows)));
        
        // Generate defaults for custom model
        // But never truncate existing data - preserve all pasted data
        if (inputs > 0 && inputLabels.length < inputs) {
          const defaults = generateDefaultLabels(inputs, 'Input');
          setInputLabels(prev => {
            const newLabels = [...prev];
            defaults.forEach((label, idx) => {
              if (idx >= newLabels.length || !newLabels[idx]?.trim()) {
                newLabels[idx] = label;
              }
            });
            // Don't slice - preserve all existing data
            return newLabels;
          });
        }
        if (outputs > 0 && outputLabels.length < outputs) {
          const defaults = generateDefaultLabels(outputs, 'Output');
          setOutputLabels(prev => {
            const newLabels = [...prev];
            defaults.forEach((label, idx) => {
              if (idx >= newLabels.length || !newLabels[idx]?.trim()) {
                newLabels[idx] = label;
              }
            });
            // Don't slice - preserve all existing data
            return newLabels;
          });
        }
      }
    }
  }, [selectedModel, customInputs, customOutputs]);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && !localStorage.getItem(FIRST_VISIT_STORAGE_KEY)) {
        setShowFirstVisitHint(true);
      }
    } catch {
      // localStorage unavailable (private mode, blocked)
    }
  }, []);

  // Auto-detect model based on data
  // Uses the maximum row count across all three columns to estimate model size
  // Updates dynamically as data is added to any column
  // Uses debounced values for performance
  const detectModelFromData = useCallback((labels: string[], outputs: string[], signals: string[]): { modelKey: string; modelName: string; isAutoDetected: boolean } | null => {
    if (labels.length === 0 && outputs.length === 0 && signals.length === 0) {
      return null;
    }

    // Count rows in each column - use array length to detect model size
    // This ensures that if user pastes 120 rows (even with empty lines), we detect 120x120
    // Only filter out headers, not empty rows (empty rows still indicate the intended size)
    const countRows = (labels: string[]): number => {
      // Find the last row with actual data (excluding headers and trailing empty rows)
      let lastDataIndex = -1;
      
      for (let i = labels.length - 1; i >= 0; i--) {
        const trimmed = labels[i]?.trim() || '';
        if (!trimmed) continue; // Skip empty rows
        
        // Check if it's a header (exact match only)
        const upper = trimmed.toUpperCase();
        if (upper === trimmed && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(trimmed)) {
          continue; // Skip header rows
        }
        
        // Found the last data row
        lastDataIndex = i;
        break;
      }
      
      if (lastDataIndex < 0) return 0;
      
      // Check if index 0 is a header - if so, data starts at index 1, so subtract 1 from count
      const firstRow = labels[0]?.trim() || '';
      let hasHeaderAtStart = false;
      if (firstRow) {
        const upper = firstRow.toUpperCase();
        hasHeaderAtStart = upper === firstRow && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(firstRow);
      }
      
      // If header is at start and lastDataIndex > 0, return lastDataIndex (data rows only)
      // Otherwise return lastDataIndex + 1 (0-based to 1-based count)
      return hasHeaderAtStart ? lastDataIndex : lastDataIndex + 1;
    };

    const maxInputRows = countRows(labels);
    const maxOutputRows = countRows(outputs);
    
    // Count signal routes - find last row with data (same logic as countRows)
    let lastSignalIndex = -1;
    for (let i = signals.length - 1; i >= 0; i--) {
      const trimmed = signals[i]?.trim() || '';
      if (!trimmed) continue;
      const upper = trimmed.toUpperCase();
      if (upper === trimmed && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(trimmed)) {
        continue;
      }
      lastSignalIndex = i;
      break;
    }
    // Apply same header logic as countRows
    let maxSignalRows = 0;
    if (lastSignalIndex >= 0) {
      const firstRow = signals[0]?.trim() || '';
      let hasHeaderAtStart = false;
      if (firstRow) {
        const upper = firstRow.toUpperCase();
        hasHeaderAtStart = upper === firstRow && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(firstRow);
      }
      maxSignalRows = hasHeaderAtStart ? lastSignalIndex : lastSignalIndex + 1;
    }
    
    // Use the maximum row count across all three columns
    // Only use the filtered counts (which exclude headers and trailing empty rows)
    // Don't use array.length as it includes headers and trailing empty rows
    const maxRows = Math.max(maxInputRows, maxOutputRows, maxSignalRows);
    
    if (maxRows === 0) return null;
    
    // Find the closest matching standard model based on the maximum row count
    // Favor standard models - only use custom if no standard model is close enough
    // For square configurations, prefer exact matches first, then models that can accommodate
    // Find exact square matches first (inputs === maxRows && outputs === maxRows)
    const exactMatch = VIDEOHUB_MODELS.find(m => 
      !m.isCustom && m.inputs === maxRows && m.outputs === maxRows
    );
    
    if (exactMatch) {
      return { modelKey: exactMatch.key, modelName: exactMatch.name, isAutoDetected: true };
    }
    
    // If no exact match, find models that can accommodate the data (inputs >= maxRows AND outputs >= maxRows)
    const candidateModels = VIDEOHUB_MODELS.filter(m => 
      !m.isCustom && m.inputs >= maxRows && m.outputs >= maxRows
    );
    
    if (candidateModels.length > 0) {
      // Find the smallest model that can accommodate the data (closest match)
      const closestModel = candidateModels.reduce((closest, current) => {
        const closestSize = Math.max(closest.inputs, closest.outputs);
        const currentSize = Math.max(current.inputs, current.outputs);
        return currentSize < closestSize ? current : closest;
      });
      return { modelKey: closestModel.key, modelName: closestModel.name, isAutoDetected: true };
    }
    
    // Only use custom if no standard model can accommodate the data
    // For custom, assume square configuration (maxRows x maxRows) based on the largest dimension
    return { modelKey: 'custom', modelName: `Custom (${maxRows}x${maxRows})`, isAutoDetected: true };
  }, []);

  // Auto-select model when data is pasted (only triggered from handlePaste, not on every edit)
  useEffect(() => {
    if (shouldAutoDetect && (!selectedModel || selectedModel === '') && detectedModel) {
      const detected = detectedModel;
      if (detected) {
        setSelectedModel(detected.modelKey);
        if (detected.modelKey === 'custom') {
          // For auto-detected custom models, use the maximum row count for both dimensions
          // This assumes square configuration based on the largest column
          // Recalculate maxRows the same way detectModelFromData does
          const countRows = (labels: string[]): number => {
            return labels.filter((l) => {
              const trimmed = l?.trim() || '';
              if (!trimmed) return true;
              const upper = trimmed.toUpperCase();
              if (upper === trimmed && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(trimmed)) {
                return false;
              }
              return true;
            }).length;
          };
          const maxInputRows = countRows(inputLabels);
          const maxOutputRows = countRows(outputLabels);
          const maxSignalRows = signalRoutes.filter(l => {
            const trimmed = l?.trim() || '';
            if (!trimmed) return true;
            const upper = trimmed.toUpperCase();
            if (upper === trimmed && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(trimmed)) {
              return false;
            }
            return true;
          }).length;
          const maxRows = Math.max(maxInputRows, maxOutputRows, maxSignalRows, debouncedInputLabels.length, debouncedOutputLabels.length, debouncedSignalRoutes.length);
          if (maxRows > 0) {
            setCustomInputs(maxRows.toString());
            setCustomOutputs(maxRows.toString());
          }
        }
      }
      setShouldAutoDetect(false); // Disable auto-detection after first run
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoDetect, inputLabels, outputLabels, signalRoutes]);

  // Debounce input data to avoid excessive parsing during typing
  const debouncedInputLabels = useDebounce(inputLabels, 300);
  const debouncedOutputLabels = useDebounce(outputLabels, 300);
  const debouncedSignalRoutes = useDebounce(signalRoutes, 300);
  
  // Memoize detectModelFromData to avoid recalculating on every render
  const detectedModel = useMemo(() => {
    return detectModelFromData(debouncedInputLabels, debouncedOutputLabels, debouncedSignalRoutes);
  }, [debouncedInputLabels, debouncedOutputLabels, debouncedSignalRoutes, detectModelFromData]);
  
  // Memoize parse result for render-time use
  const memoizedParseResult = useMemo(() => {
    if (debouncedInputLabels.length === 0 && debouncedOutputLabels.length === 0 && debouncedSignalRoutes.length === 0) {
      return { routes: [], unmatchedRoutes: [] };
    }
    return parseThreeColumns(debouncedInputLabels, debouncedOutputLabels, debouncedSignalRoutes);
  }, [debouncedInputLabels, debouncedOutputLabels, debouncedSignalRoutes]);

  const deviceCalloutPorts = useMemo(() => {
    const routes = memoizedParseResult.routes;
    const maxInput = routes.length > 0 ? Math.max(...routes.map((r) => r.input), 0) : 0;
    const maxOutput = routes.length > 0 ? Math.max(...routes.map((r) => r.output), 0) : 0;
    return { parsedMaxInputPort: maxInput, parsedMaxOutputPort: maxOutput };
  }, [memoizedParseResult]);

  // Parse and validate when data changes (debounced)
  useEffect(() => {
    // Allow validation even without explicit model selection - use auto-detected if available
    const effectiveModel = selectedModel || detectedModel?.modelKey || '';
    
    if (!effectiveModel) {
      setValidation(null);
      setParsedRoutesWithCustomFlag([]);
      setUnmatchedRoutes([]);
      setError(null);
          return;
        }
    
    // If no data at all, clear validation
    if (debouncedInputLabels.length === 0 && debouncedOutputLabels.length === 0 && debouncedSignalRoutes.length === 0) {
      setValidation(null);
      setParsedRoutesWithCustomFlag([]);
      setUnmatchedRoutes([]);
      setError(null);
      return;
    }

    try {
      // Parse routes from three columns
      const parseResult = parseThreeColumns(debouncedInputLabels, debouncedOutputLabels, debouncedSignalRoutes);
      let routes = parseResult.routes;
      const unmatched = parseResult.unmatchedRoutes;
      
      // Store unmatched routes for display
      setUnmatchedRoutes(unmatched);
      
      // Check if Signal/Route column is empty (1-to-1 mapping)
      const hasSignalRouteData = signalRoutes.some(route => {
        const trimmed = route?.trim() || '';
        return trimmed && !trimmed.match(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i);
      });

      if (routes.length === 0) {
        setValidation(null);
        setParsedRoutesWithCustomFlag([]);
        setUnmatchedRoutes([]);

        if (!hasSignalRouteData) {
          // Labels-only state is valid; no blocking error
          setError(null);
        } else {
          // Signal/Route present but no routes: block XML and notify user that routes don't match labels
          setError('No routes found. Please ensure Data in Signal/Route matches Input Labels or export file will be Factory Default.');
        }
        return;
      }

      // Get the model - use effective model (selected or auto-detected)
      const effectiveModel = selectedModel || detectedModel?.modelKey || '';
      let model;
      if (effectiveModel === 'custom' || effectiveModel.startsWith('custom-')) {
        const inputs = parseInt(customInputs) || 0;
        const outputs = parseInt(customOutputs) || 0;
        if (inputs > 0 && outputs > 0) {
          model = createCustomModel(inputs, outputs);
        } else {
          // Try to infer from data
          const { routes } = parseThreeColumns(debouncedInputLabels, debouncedOutputLabels, debouncedSignalRoutes);
          if (routes.length > 0) {
            const maxInput = Math.max(...routes.map(r => r.input));
            const maxOutput = Math.max(...routes.map(r => r.output));
            model = createCustomModel(maxInput, maxOutput);
          } else {
            setValidation(null);
            setParsedRoutesWithCustomFlag([]);
            setUnmatchedRoutes([]);
            return;
          }
        }
      } else if (effectiveModel) {
        model = getVideohubModel(effectiveModel);
      }
      
      if (!model) {
        setValidation(null);
        setParsedRoutesWithCustomFlag([]);
        return;
      }

        if (model) {
        // Fill in missing routes for outputs that have labels but no routes
        // Create a set of existing output numbers from parsed routes
        const existingOutputs = new Set(routes.map(r => r.output));
        
        // Check each row to see if it needs a route
        // Create routes for all rows (including empty ones) using defaults, but only if within model's port range
        // Empty rows are valid and should get default routes unless they exceed the model's port range
        const maxPorts = Math.max(model.inputs, model.outputs);
        for (let i = 0; i < Math.max(debouncedOutputLabels.length, debouncedInputLabels.length, debouncedSignalRoutes.length); i++) {
          const outputLabel = debouncedOutputLabels[i]?.trim() || '';
          const inputLabel = debouncedInputLabels[i]?.trim() || '';
          const signalRoute = debouncedSignalRoutes[i]?.trim() || '';
          
          // Skip header rows
          const isHeader = (text: string): boolean => {
            const trimmed = text.trim();
            if (!trimmed) return false;
            const upper = trimmed.toUpperCase();
            if (upper !== trimmed) return false;
            return /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(trimmed);
          };
          
          if (isHeader(outputLabel) || isHeader(inputLabel) || isHeader(signalRoute)) continue;
          
          // Determine the output number for this row
          // Extract from output label if available, otherwise use row position (capped at model max)
          let outputNum: number | null = null;
          const outputPattern = /Output\s*[:\-]?\s*(\d+)/i;
          const outputMatch = outputLabel.match(outputPattern);
          if (outputMatch) {
            const num = parseInt(outputMatch[1], 10);
            if (!isNaN(num) && num > 0 && !isBroadcastIdentifier(num, outputLabel)) {
              outputNum = num;
            }
          }
          if (!outputNum) {
            // Use row position, but cap it at the model's max ports
            outputNum = Math.min(i + 1, maxPorts);
          }
          
          // Validate that both input and output numbers are within the model's range before creating route
          // Skip only if port numbers exceed the model's range (not because row is empty)
          const inputNum = outputNum; // For 1-to-1 routes, input equals output
          if (outputNum > model.outputs || inputNum > model.inputs) continue;
          
          // If no route exists for this output, create a 1-to-1 route
          // Use default labels if row is empty - modifications will control export behavior
          if (!existingOutputs.has(outputNum)) {
            routes.push({
              input: inputNum,
              output: outputNum,
              label: inputLabel || outputLabel || `Input ${String(inputNum).padStart(2, '0')}`,
              originalRow: i + 1,
              isCustom: false // Filled-in route, not from Signal/Route matching
            });
            existingOutputs.add(outputNum); // Mark as existing to avoid duplicates
          }
        }
        
        // Store parsed routes for real-time display (with original labels)
        // Match routes back to their source rows based on Signal/Route and Output Label
        let routesWithLabels = routes.map((route) => {
          // Find the row that generated this route
          // The route was created from a Signal/Route matching an Input Label, and an Output Label
          let matchedRowIndex = -1;
          let matchedInputLabel = '';
          
          // If no Signal/Route data, fill labels by row index (strict 1→1 preview)
          const hasSignal = signalRoutes.some(r => {
            const t = (r || '').trim();
            return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
          });
          if (!hasSignal) {
            const idx = route.input - 1; // 1-based to 0-based
            matchedRowIndex = idx;
            matchedInputLabel = (debouncedInputLabels[idx] || '').trim();
          } else {
            // Find which row has this signal route and output
            for (let i = 0; i < Math.max(debouncedSignalRoutes.length, debouncedOutputLabels.length); i++) {
              const signalRoute = debouncedSignalRoutes[i]?.trim() || '';
              const outputLabel = debouncedOutputLabels[i]?.trim() || '';
              
              if (!signalRoute || !outputLabel) continue;
              
              // Check if this row's output matches the route's output
              const outputNum = extractNumber(outputLabel);
              let outputMatches = outputNum === route.output;
              
              // If no number in output, check sequential position
              if (!outputNum) {
                let outputSeq = 0;
                for (let j = 0; j <= i; j++) {
                  const label = outputLabels[j]?.trim() || '';
                  if (label) {
                    // Simple check - not a header if it contains numbers or is not all caps
                    const upper = label.toUpperCase();
                    const isHeader = upper === label && (
                      upper.includes('SIGNAL') && upper.includes('SOURCE') ||
                      upper === 'DESTINATION' ||
                      (upper.includes('INPUT') && upper.includes('LABEL')) ||
                      (upper.includes('OUTPUT') && upper.includes('LABEL'))
                    );
                    if (!isHeader) outputSeq++;
                  }
                }
                outputMatches = outputSeq === route.output;
              }
              
              if (outputMatches && signalRoute === route.label) {
                matchedRowIndex = i;
                
                // Find which input label matches this signal route
                const normalizedSignal = signalRoute.toUpperCase().trim();
                for (let j = 0; j < inputLabels.length; j++) {
                  const inputLabel = inputLabels[j]?.trim() || '';
                  if (!inputLabel) continue;
                  
                  const normalizedInput = inputLabel.toUpperCase().trim();
                  if (normalizedInput === normalizedSignal || 
                      normalizedInput.includes(normalizedSignal) ||
                      normalizedSignal.includes(normalizedInput)) {
                    matchedInputLabel = inputLabel;
                    break;
                  }
                }
                break;
              }
            }
          }
          
          return {
            input: route.input,
            output: route.output,
            label: route.label,
            inputLabel: matchedInputLabel || (debouncedInputLabels[route.input - 1]?.trim() || ''),
            outputLabel: matchedRowIndex >= 0 ? (debouncedOutputLabels[matchedRowIndex] || '') : (debouncedOutputLabels[route.output - 1]?.trim() || '')
          };
        });

        // If no routes and no Signal/Route data, synthesize 1-to-1 routes up to the largest column
        // ONLY when both Input and Output columns have real (non-default, non-header) labels
        if (routes.length === 0 && !hasSignalRouteData) {
          const hasRealInputLabelsForPreview = inputLabels.some((v, idx) => {
            const t = (v || '').trim();
            if (!t) return false;
            const upper = t.toUpperCase();
            if (upper === t && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t)) return false;
            return !isDefaultGridLabel(t, idx, 'input');
          });
          const hasRealOutputLabelsForPreview = debouncedOutputLabels.some((v, idx) => {
            const t = (v || '').trim();
            if (!t) return false;
            const upper = t.toUpperCase();
            if (upper === t && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t)) return false;
            return !isDefaultGridLabel(t, idx, 'output');
          });
          if (hasRealInputLabelsForPreview && hasRealOutputLabelsForPreview) {
            const total = Math.max(inputLabels.length, outputLabels.length);
            routesWithLabels = Array.from({ length: total }, (_, i) => ({
              input: i + 1,
              output: i + 1,
              label: inputLabels[i]?.trim() || `Input ${String(i + 1).padStart(2, '0')}`,
              inputLabel: inputLabels[i]?.trim() || '',
              outputLabel: outputLabels[i]?.trim() || ''
            }));
          } else {
            routesWithLabels = [];
          }
        }
        setParsedRoutes(routesWithLabels);
        
        // Store routes with isCustom flag for summary display
        setParsedRoutesWithCustomFlag(routes);

        // Convert routes to the format expected by validateMapping
        // We need to create rows with column names, preserving original row numbers
        const rows = routes.map((route, index) => ({
          input: route.input.toString(),
          output: route.output.toString(),
          label: route.label,
          originalRow: String(route.originalRow || (index + 1)) // Use original row number if available
        }));

        const mapping = {
          input: 'input',
          output: 'output',
          label: 'label'
        };

        // Check if this is a 1-to-1 mapping (Signal/Route column was empty)
        // This was already calculated above, but we need it here for validation
        const hasSignalRouteDataForValidation = debouncedSignalRoutes.some(route => {
          const trimmed = route?.trim() || '';
          return trimmed && !trimmed.match(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i);
        });
        const isOneToOneMappingForValidation = !hasSignalRouteDataForValidation;

        // Validate the mapping - pass isOneToOneMapping flag to suppress duplicate warnings for 1-to-1 mappings
        const result = validateMapping(rows, mapping, model, isOneToOneMappingForValidation);
        
        // Add unmatched route errors to validation result
        if (unmatched.length > 0) {
          const unmatchedErrors = unmatched.map(ur => 
            `Row ${ur.originalRow}: Signal/Route "${ur.signalRoute}" could not be matched to any Input Label`
          );
          result.errors = [...(result.errors || []), ...unmatchedErrors];
          result.isValid = false;
        }
        
        setValidation(result);
        // No hard error when falling back to 1-to-1; provide no blocking error
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse data');
      setValidation(null);
      setParsedRoutesWithCustomFlag([]);
      setUnmatchedRoutes([]);
    }
  }, [
    debouncedInputLabels,
    debouncedOutputLabels,
    debouncedSignalRoutes,
    inputLabels,
    outputLabels,
    signalRoutes,
    selectedModel,
    customInputs,
    customOutputs,
    detectedModel,
  ]);

  // When data validates without errors and dataset is complete, minimize preview and focus downloads
  useEffect(() => {
    if (!validation) return;
    const noErrors = Array.isArray(validation.errors) && validation.errors.length === 0;
    if (!noErrors) {
      // Reset the ref when there are errors, so we can auto-minimize again when errors are fixed
      lastAutoMinimizedRef.current = null;
      return;
    }
    const hasSignal = debouncedSignalRoutes.some(r => {
      const t = (r || '').trim();
      return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
    });
    const hasInputs = debouncedInputLabels.some(v => (v || '').trim());
    const hasOutputs = debouncedOutputLabels.some(v => (v || '').trim());
    const isComplete = hasSignal || (hasInputs && hasOutputs);
    if (isComplete) {
      // Create a unique key for this validation state
      const validationKey = `${validation.validRoutes.length}-${hasSignal ? 'signal' : 'labels'}`;
      
      // Only auto-minimize if we haven't already done so for this validation state
      if (lastAutoMinimizedRef.current !== validationKey) {
        if (isPreviewOpen) {
          setIsPreviewOpen(false);
        }
        lastAutoMinimizedRef.current = validationKey;
        setTimeout(() => downloadsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
      }
    }
  }, [validation, inputLabels, outputLabels, signalRoutes]);

  // Handle keyboard paste (Ctrl+V / Cmd+V)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, _column: 'input' | 'output' | 'signal', _index: number) => {
    // Handle Ctrl+V (Windows/Linux) or Cmd+V (Mac)
    if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
      // Ensure textarea is focused
      const textarea = e.currentTarget;
      if (document.activeElement !== textarea) {
        textarea.focus();
      }
      // Don't prevent default - let the native paste event fire
      // The onPaste handler should catch it
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>, column: 'input' | 'output' | 'signal', startRowIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Try multiple methods to get clipboard data
    let pastedText = '';
    try {
      pastedText = e.clipboardData.getData('text/plain') || 
                   e.clipboardData.getData('text') || 
                   e.clipboardData.getData('');
    } catch (err) {
      console.error('Failed to get clipboard data:', err);
      return;
    }
    
    if (!pastedText || pastedText.trim() === '') {
      return;
    }
    
    // Detect tabular paste (tab-delimited). If detected, distribute into three columns.
    try {
      const rawLines = pastedText.split(/\r?\n/);
      const tabSplit = rawLines.map(l => l.split('\t'));
      const hasTabs = tabSplit.some(arr => arr.length > 1);
      if (hasTabs) {
        // Identify header row if present (first line)
        const first = tabSplit[0] || [];
        const isHeaderCell = (v: string) => {
          const t = (v || '').trim();
          if (!t) return false;
          const u = t.toUpperCase();
          return (
            /^INPUT\s*LABEL$/i.test(t) ||
            /^OUTPUT\s*LABEL$/i.test(t) ||
            /^(SIGNAL\/?ROUTE|ROUTE|SIGNAL\/?SOURCE)$/i.test(t) ||
            (u === t && (u.includes('INPUT') && u.includes('LABEL'))) ||
            (u === t && (u.includes('OUTPUT') && u.includes('LABEL')))
          );
        };
        const firstIsHeader = first.some(isHeaderCell);

        // Start from current arrays to avoid overwriting unrelated columns
        const nextInputs = [...inputLabels];
        const nextOutputs = [...outputLabels];
        const nextSignals = [...signalRoutes];

        // Ensure arrays are long enough
        const maxNeededIndex = startRowIndex + tabSplit.length;
        while (nextInputs.length <= maxNeededIndex) nextInputs.push('');
        while (nextOutputs.length <= maxNeededIndex) nextOutputs.push('');
        while (nextSignals.length <= maxNeededIndex) nextSignals.push('');

        let appliedRows = 0;
        for (let i = 0; i < tabSplit.length; i++) {
          if (firstIsHeader && i === 0) continue; // skip header row
          const cols = tabSplit[i] || [];
          const r = startRowIndex + appliedRows; // target row index starting from startRowIndex

          if (column === 'input') {
            // Map: col0->input, col1->output, col2->signal
            nextInputs[r] = (cols[0] || '').trim();
            if (cols.length > 1) nextOutputs[r] = (cols[1] || '').trim();
            if (cols.length > 2) nextSignals[r] = (cols[2] || '').trim();
          } else if (column === 'output') {
            // Map: col0->output, col1->signal
            nextOutputs[r] = (cols[0] || '').trim();
            if (cols.length > 1) nextSignals[r] = (cols[1] || '').trim();
          } else {
            // column === 'signal' -> col0->signal
            nextSignals[r] = (cols[0] || '').trim();
          }
          appliedRows++;
        }

        setInputLabels(nextInputs);
        setOutputLabels(nextOutputs);
        setSignalRoutes(nextSignals);
        
        // Trigger auto-detection on paste
        setShouldAutoDetect(true);

        const newRowCountFromTable = Math.max(nextInputs.length, nextOutputs.length, nextSignals.length, appliedRows, rowCount);
        setRowCount(Math.min(newRowCountFromTable, maxRows));

        // If we now have a full set (any signal data present OR both inputs and outputs filled), scroll to downloads
        const hasSignalData = nextSignals.some(r => {
          const t = (r || '').trim();
          return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
        });
        const hasInputs = nextInputs.some(v => (v || '').trim());
        const hasOutputs = nextOutputs.some(v => (v || '').trim());
        if (hasSignalData || (hasInputs && hasOutputs)) {
          setTimeout(() => downloadsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
        }
        return;
      }
    } catch {
      // Fallback to single-column handling below
    }
    
    // Split by lines - preserve empty lines to maintain alignment
    // Handle both \r\n (Windows) and \n (Unix/Mac) line endings
    let lines = pastedText.split(/\r?\n/);
    
    // Note: We preserve ALL lines including trailing empty ones
    // This maintains row alignment with other columns
    // Only remove a trailing empty line if it's the ONLY line (prevents issues with single empty paste)
    if (lines.length === 1 && lines[0].trim() === '') {
      return; // Don't paste a single empty line
    }
    
    // Remove header lines but preserve empty lines and their positions
    // Be more specific - only match actual header patterns, not data like "INPUT 08"
    const isHeaderLine = (line: string): boolean => {
      const trimmed = line.trim();
      if (!trimmed) return false; // Don't treat empty lines as headers
      const upper = trimmed.toUpperCase();
      
      // Only match if it's ALL CAPS and matches specific header patterns
      if (upper !== trimmed) return false; // Not all caps, can't be a header
      
      // Match specific header patterns
      const headerPatterns = [
        /^SIGNAL\/?SOURCE$/i,
        /^DESTINATION$/i,
        /^INPUT\s+LABEL$/i,
        /^OUTPUT\s+LABEL$/i,
        /^SIGNAL\/?ROUTE$/i,
        /^ROUTE$/i,
        /^LABEL$/i
      ];
      
      if (headerPatterns.some(pattern => pattern.test(trimmed))) {
        return true;
      }
      
      // Check for header-like phrases (but not single words that might be data)
      if (trimmed.includes('SIGNAL') && trimmed.includes('SOURCE')) return true;
      if (trimmed.includes('INPUT') && trimmed.includes('LABEL')) return true;
      if (trimmed.includes('OUTPUT') && trimmed.includes('LABEL')) return true;
      
      // Don't treat "INPUT 08" or "OUTPUT 03" as headers - those are data
      return false;
    };

    // Filter headers but keep empty lines to maintain row alignment
    const finalLines: string[] = [];
    for (let i = 0; i < lines.length; i++) {
      const originalLine = lines[i];
      const trimmed = originalLine.trim();
      
      // Skip header lines
      if (isHeaderLine(originalLine)) {
        continue;
      }
      
      // Preserve the line - if it was empty, keep it as empty string
      // This maintains row alignment across columns
      finalLines.push(trimmed);
    }
    
    // Don't return early if empty - we might want to clear the column
    // But if we filtered everything out, there's nothing to do
    if (finalLines.length === 0 && lines.some(l => l.trim().length > 0)) {
      // We had content but it was all headers
      return;
    }
    
    // Update the appropriate column starting from startRowIndex
    // Preserve existing data and only update the rows being pasted
    if (column === 'input') {
      const newLabels = [...inputLabels];
      // Ensure array is long enough
      while (newLabels.length <= startRowIndex + finalLines.length - 1) {
        newLabels.push('');
      }
      // Paste starting from startRowIndex
      finalLines.forEach((line, idx) => {
        newLabels[startRowIndex + idx] = line;
      });
      setInputLabels(newLabels);
    } else if (column === 'output') {
      const newLabels = [...outputLabels];
      // Ensure array is long enough
      while (newLabels.length <= startRowIndex + finalLines.length - 1) {
        newLabels.push('');
      }
      // Paste starting from startRowIndex
      finalLines.forEach((line, idx) => {
        newLabels[startRowIndex + idx] = line;
      });
      setOutputLabels(newLabels);
    } else {
      const newRoutes = [...signalRoutes];
      // Ensure array is long enough
      while (newRoutes.length <= startRowIndex + finalLines.length - 1) {
        newRoutes.push('');
      }
      // Paste starting from startRowIndex
      finalLines.forEach((line, idx) => {
        newRoutes[startRowIndex + idx] = line;
      });
      setSignalRoutes(newRoutes);
    }
    
    // Trigger auto-detection on paste
    setShouldAutoDetect(true);
    
    // Auto-expand row count if needed
    const newRowCount = Math.max(rowCount, startRowIndex + finalLines.length);
    setRowCount(Math.min(newRowCount, maxRows));

    // Scroll to downloads if we have a full set after single-column paste
    // Note: We need to check the updated arrays, but since state updates are async,
    // we'll check the finalLines we just processed plus existing data
    const hasSignalNow = column === 'signal' 
      ? finalLines.some(r => {
          const t = (r || '').trim();
          return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
        }) || signalRoutes.some(r => {
          const t = (r || '').trim();
          return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
        })
      : signalRoutes.some(r => {
          const t = (r || '').trim();
          return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
        });
    const inputsNow = column === 'input'
      ? finalLines.some(v => (v || '').trim()) || inputLabels.some(v => (v || '').trim())
      : inputLabels.some(v => (v || '').trim());
    const outputsNow = column === 'output'
      ? finalLines.some(v => (v || '').trim()) || outputLabels.some(v => (v || '').trim())
      : outputLabels.some(v => (v || '').trim());
    if (hasSignalNow || (inputsNow && outputsNow)) {
      setTimeout(() => downloadsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    }
  };

  const applyTextTransformations = (text: string): string =>
    applyVideohubTextTransformations(text, {
      whitelistWords,
      shortenLabels,
      removeDoubleLetters,
      separateWordsWithHyphens,
      removeSpaces,
      removeVowels,
      uppercaseStandardize,
      truncateToSpecificLength,
      specificTruncateLength,
      truncateToMaxLength,
    });

  // Filter Input Labels for autocomplete based on typed value
  const getAutocompleteSuggestions = (typedValue: string): string[] => {
    if (!typedValue || typedValue.trim() === '') {
      // If empty, return all non-default, non-header Input Labels in order
      return inputLabels
        .map((label, idx) => ({ label: label?.trim() || '', index: idx }))
        .filter(({ label, index: idx }) => {
          if (!label) return false;
          // Filter out headers
          const upper = label.toUpperCase();
          if (upper === label && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(label)) {
            return false;
          }
          // Filter out default labels
          return !isDefaultGridLabel(label, idx, 'input');
        })
        .map(({ label }) => label)
        .slice(0, 10); // Limit to first 10
    }

    const lowerTyped = typedValue.toLowerCase().trim();
    
    // Filter Input Labels that start with or contain the typed value
    return inputLabels
      .map((label, idx) => ({ label: label?.trim() || '', index: idx }))
      .filter(({ label, index: idx }) => {
        if (!label) return false;
        // Filter out headers
        const upper = label.toUpperCase();
        if (upper === label && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(label)) {
          return false;
        }
        // Filter out default labels
        if (isDefaultGridLabel(label, idx, 'input')) {
          return false;
        }
        // Check if label matches the typed value
        const lowerLabel = label.toLowerCase();
        return lowerLabel.startsWith(lowerTyped) || lowerLabel.includes(lowerTyped);
      })
      .sort((a, b) => {
        // Prioritize exact matches and starts-with matches
        const aLower = a.label.toLowerCase();
        const bLower = b.label.toLowerCase();
        const aStarts = aLower.startsWith(lowerTyped);
        const bStarts = bLower.startsWith(lowerTyped);
        
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        
        // Then sort by index (original order)
        return a.index - b.index;
      })
      .map(({ label }) => label)
      .slice(0, 10); // Limit to 10 suggestions
  };

  const handleInputChange = (index: number, value: string, column: 'input' | 'output' | 'signal') => {
    if (column === 'input') {
      const newLabels = [...inputLabels];
      newLabels[index] = value;
      setInputLabels(newLabels);
    } else if (column === 'output') {
      const newLabels = [...outputLabels];
      newLabels[index] = value;
      setOutputLabels(newLabels);
      } else {
      const newRoutes = [...signalRoutes];
      newRoutes[index] = value;
      setSignalRoutes(newRoutes);
      
      // Trigger autocomplete for Signal/Route column
      const suggestions = getAutocompleteSuggestions(value);
      if (suggestions.length > 0) {
        setAutocompleteRow(index);
        setAutocompleteSuggestions(suggestions);
        setSelectedSuggestionIndex(0);
      } else {
        setAutocompleteRow(null);
        setAutocompleteSuggestions([]);
      }
    }
    
    // Auto-expand if typing beyond current rows
    if (index >= rowCount - 1) {
      setRowCount(Math.min(index + 2, maxRows));
    }
  };

  // Handle cell focus - select all if it's a default value so user can immediately paste
  const handleCellFocus = (index: number, column: 'input' | 'output' | 'signal', e: React.FocusEvent<HTMLTextAreaElement>) => {
    const currentValue = column === 'input' 
      ? inputLabels[index] || ''
      : column === 'output'
      ? outputLabels[index] || ''
      : signalRoutes[index] || '';
    
    // If it's a default label, select all so user can immediately paste
    if (isDefaultGridLabel(currentValue, index, column)) {
      e.target.select();
    }
  };

  // Handle cell mouse down for selection
  const handleCellMouseDown = (row: number, col: 'input' | 'output' | 'signal', e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left mouse button
    // Only prevent default if clicking on the cell background, not the textarea
    // This allows the textarea to receive all events normally
    if (e.target === e.currentTarget) {
      e.preventDefault();
    }
    setSelectionStart({ row, col });
    setSelectionEnd({ row, col });
    setIsSelecting(true);
  };

  // Handle cell mouse enter during selection
  const handleCellMouseEnter = (row: number, col: 'input' | 'output' | 'signal') => {
    if (isSelecting && selectionStart) {
      setSelectionEnd({ row, col });
    }
  };

  // Handle mouse up to end selection
  useEffect(() => {
    const handleMouseUp = () => {
      setIsSelecting(false);
    };
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [isSelecting]);

  // Check if a cell is selected
  const isCellSelected = (row: number, col: 'input' | 'output' | 'signal'): boolean => {
    if (!selectionStart || !selectionEnd) return false;
    
    const startRow = Math.min(selectionStart.row, selectionEnd.row);
    const endRow = Math.max(selectionStart.row, selectionEnd.row);
    const startCol = selectionStart.row <= selectionEnd.row ? selectionStart.col : selectionEnd.col;
    const endCol = selectionStart.row <= selectionEnd.row ? selectionEnd.col : selectionStart.col;
    
    // For now, only allow selection within the same column
    if (col !== startCol || col !== endCol) return false;
    
    return row >= startRow && row <= endRow;
  };

  // Handle clicking on a suggestion to apply it
  const handleSuggestionClick = (rowIndex: number, suggestion: string) => {
    const newSignalRoutes = [...signalRoutes];
    newSignalRoutes[rowIndex] = suggestion;
    setSignalRoutes(newSignalRoutes);
    
    // Show "Suggestion Applied" message for 2.5 seconds with animation
    setSuggestionAppliedRow(rowIndex);
    setTimeout(() => {
      setSuggestionAppliedRow(null);
    }, 2500);
  };

  // Handle clicking on unmatched Signal/Route to focus the cell
  const handleUnmatchedRouteClick = (rowIndex: number) => {
    const textarea = signalTextareaRefs.current.get(rowIndex);
    if (textarea) {
      textarea.focus();
      textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Select all text in the textarea
      // Autocomplete will show when user starts typing
      setTimeout(() => {
        textarea.select();
      }, 100); // Small delay to ensure focus is complete
    }
  };

  const handleGridReset = useCallback(() => {
    setInputLabels([]);
    setOutputLabels([]);
    setSignalRoutes([]);
    setSelectedModel('');
    setCustomInputs('');
    setCustomOutputs('');
    setRowCount(6);
    setShouldAutoDetect(true);
    setValidation(null);
    setParsedRoutes([]);
    setParsedRoutesWithCustomFlag([]);
    setUnmatchedRoutes([]);
    setError(null);
  }, []);

  // Handle autocomplete suggestion selection
  const applyAutocompleteSuggestion = (rowIndex: number, suggestion: string) => {
    const newSignalRoutes = [...signalRoutes];
    newSignalRoutes[rowIndex] = suggestion;
    setSignalRoutes(newSignalRoutes);
    setAutocompleteRow(null);
    setAutocompleteSuggestions([]);
    
    // Focus the textarea and select all
    setTimeout(() => {
      const textarea = signalTextareaRefs.current.get(rowIndex);
      if (textarea) {
        textarea.focus();
        textarea.select();
      }
    }, 0);
  };

  // Handle keyboard navigation for autocomplete
  const handleAutocompleteKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, rowIndex: number) => {
    if (autocompleteRow !== rowIndex || autocompleteSuggestions.length === 0) {
      return; // Not in autocomplete mode for this cell
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => 
        prev < autocompleteSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : 0);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      if (autocompleteSuggestions[selectedSuggestionIndex]) {
        applyAutocompleteSuggestion(rowIndex, autocompleteSuggestions[selectedSuggestionIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setAutocompleteRow(null);
      setAutocompleteSuggestions([]);
    }
  };

  const handleDownloadFile = async (fileType: 'xml' | 'labels' | 'both') => {
    if (!selectedModel) {
      setError('Please select a Videohub model first.');
      return;
    }

    // For XML, we need valid routes
    if (fileType === 'xml') {
      if (!validation || validation.validRoutes.length === 0) {
        setError('No routes to generate. Please check your data and fix any errors.');
        return;
      }
    }

    setIsGenerating(true);
    setError(null);

    try {
      let modelKey = selectedModel;
      
      if (selectedModel === 'custom') {
        const inputs = parseInt(customInputs) || 0;
        const outputs = parseInt(customOutputs) || 0;
        if (inputs > 0 && outputs > 0) {
          modelKey = `custom-${inputs}x${outputs}`;
        } else {
          setError('Please enter valid input and output counts for custom configuration');
          setIsGenerating(false);
          return;
        }
      }

      // For labels only, we don't need routes validation
      // For XML and 'both', we need routes
      const routes = (fileType === 'xml' || fileType === 'both')
        ? validation.validRoutes.map((route: { input: number; output: number; label?: string }) => ({
            input: route.input,
            output: route.output,
            label: route.label || `Route ${route.input}->${route.output}`
          }))
        : [];

      // Apply text transformations to labels before sending to API
      // Apply port prefix based on checkboxes
      // Port number is based on array index (label at index 0 = port 1, index 1 = port 2, etc.)
      const transformedInputLabels = inputLabels.map((label, idx) =>
        withPrependedPortIndex(
          applyTextTransformations(label),
          idx,
          prependPortNumber,
          prependPortToInputLabels
        )
      );

      const transformedOutputLabels = outputLabels.map((label, idx) =>
        withPrependedPortIndex(
          applyTextTransformations(label),
          idx,
          prependPortNumber,
          prependPortToOutputLabels
        )
      );
      const transformedRoutes = routes.map((route: { input: number; output: number; label: string }) => ({
        ...route,
        label: applyTextTransformations(route.label)
      }));

      const preDownload = validateBeforeDownload(
        fileType,
        modelKey,
        transformedRoutes,
        transformedInputLabels,
        transformedOutputLabels
      );
      if (!preDownload.ok) {
        setError(preDownload.message);
        setIsGenerating(false);
        return;
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          routes: transformedRoutes,
          modelKey: modelKey,
          inputLabels: transformedInputLabels,
          outputLabels: transformedOutputLabels,
          fileType: fileType
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Generation failed: ${response.statusText}`);
      }

      // Get filename from response headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : (fileType === 'xml' ? 'videohub_routing.xml' : fileType === 'labels' ? 'videohub_labels.txt' : 'VideohubExport.zip');

      // Create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      const errorMessage = fileType === 'xml' ? 'XML' : fileType === 'labels' ? 'Labels' : 'ZIP';
      setError(error instanceof Error ? error.message : `${errorMessage} generation failed`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateXml = () => handleDownloadFile('xml');
  const handleGenerateLabels = () => handleDownloadFile('labels');
  const handleGenerateBoth = () => handleDownloadFile('both');

  const pushMappedRowsToGrid = useCallback(
    (rows: Array<Record<string, string>>, mapping: ColumnMapping) => {
      const newInputLabels: string[] = [];
      const newOutputLabels: string[] = [];
      const newSignalRoutes: string[] = [];
      rows.forEach((row) => {
        newInputLabels.push(mapping.input ? row[mapping.input] || '' : '');
        newOutputLabels.push(mapping.output ? row[mapping.output] || '' : '');
        newSignalRoutes.push(mapping.label ? row[mapping.label] || '' : '');
      });
      setInputLabels(newInputLabels);
      setOutputLabels(newOutputLabels);
      setSignalRoutes(newSignalRoutes);
      const dataRows = Math.max(newInputLabels.length, newOutputLabels.length, newSignalRoutes.length);
      setRowCount(Math.max(6, Math.min(dataRows, maxRows)));
      setError(null);
      setShowImportTemplateHelp(false);
    },
    [maxRows]
  );

  const openImportWizard = useCallback((headers: string[], rows: Array<Record<string, string>>) => {
    setImportPayload({ headers, rows });
    setImportMappingOpen(true);
    setError(null);
    setShowImportTemplateHelp(false);
  }, []);

  const {
    fileImportHint,
    urlImportHint,
    isFileImporting,
    isUrlImporting,
    sheetPickerOpen,
    sheetPickerSheets,
    onSheetPickerOpenChange,
    handleFileUpload,
    handleUrlImport,
    handleSheetPicked,
  } = useFileImport({
    openImportWizard,
    setError,
    setShowImportTemplateHelp,
  });

  const applyBundledExample = useCallback((id: BundledExampleId) => {
    const ex = getBundledExample(id);
    if (!ex) return;
    setValidation(null);
    setParsedRoutes([]);
    setParsedRoutesWithCustomFlag([]);
    setUnmatchedRoutes([]);
    setError(null);
    setShowImportTemplateHelp(false);
    setCustomInputs('');
    setCustomOutputs('');
    setInputLabels(ex.inputLabels);
    setOutputLabels(ex.outputLabels);
    setSignalRoutes(ex.signalRoutes);
    if (ex.id === 'blank') {
      setRowCount(1);
      setSelectedModel('');
      setShouldAutoDetect(true);
    } else {
      const model = getVideohubModel(ex.modelKey);
      const modelRows = model ? Math.max(model.inputs, model.outputs) : ex.inputLabels.length;
      setRowCount(
        Math.min(
          maxRows,
          Math.max(6, modelRows, ex.inputLabels.length, ex.outputLabels.length, ex.signalRoutes.length)
        )
      );
      setSelectedModel(ex.modelKey);
      setShouldAutoDetect(false);
    }
    setExampleSelectKey((k) => k + 1);
  }, [maxRows]);

  const dismissFirstVisitHint = useCallback(() => {
    try {
      localStorage.setItem(FIRST_VISIT_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
    setShowFirstVisitHint(false);
  }, []);

  const hasGridData = useMemo(
    () =>
      inputLabels.some((s) => s.trim()) ||
      outputLabels.some((s) => s.trim()) ||
      signalRoutes.some((s) => s.trim()),
    [inputLabels, outputLabels, signalRoutes]
  );

  const showOnboardingEmptyState = useMemo(
    () =>
      !hasGridData &&
      inputLabels.length === 0 &&
      outputLabels.length === 0 &&
      signalRoutes.length === 0,
    [hasGridData, inputLabels.length, outputLabels.length, signalRoutes.length]
  );

  const previewBuildInput = useMemo(() => {
    if (!selectedModel || !validation?.validRoutes?.length) return null;
    let modelKey = selectedModel;
    if (selectedModel === 'custom') {
      const inputs = parseInt(customInputs, 10) || 0;
      const outputs = parseInt(customOutputs, 10) || 0;
      if (!(inputs > 0 && outputs > 0)) return null;
      modelKey = `custom-${inputs}x${outputs}`;
    }
    const routes = validation.validRoutes.map((route: { input: number; output: number; label?: string }) => ({
      input: route.input,
      output: route.output,
      label: applyTextTransformations(route.label || `Route ${route.input}->${route.output}`),
    }));
    return { modelKey, routes };
  }, [
    selectedModel,
    customInputs,
    customOutputs,
    validation,
    whitelistWords,
    shortenLabels,
    removeDoubleLetters,
    separateWordsWithHyphens,
    removeSpaces,
    removeVowels,
    uppercaseStandardize,
    truncateToSpecificLength,
    specificTruncateLength,
    truncateToMaxLength,
  ]);

  const debouncedPreviewBuildInput = useDebounce(previewBuildInput, 280);

  const previewFullXml = useMemo(() => {
    if (!debouncedPreviewBuildInput?.routes?.length) return null;
    try {
      return buildVideohubXmlFromRoutes(debouncedPreviewBuildInput.routes, debouncedPreviewBuildInput.modelKey);
    } catch {
      return null;
    }
  }, [debouncedPreviewBuildInput]);

  const xmlStructureValidation = useMemo(() => {
    if (!previewFullXml) return null;
    return validateGeneratedXML(previewFullXml.xml, previewFullXml.xmlRoutes, previewFullXml.model);
  }, [previewFullXml]);

  // Ensure arrays are at least rowCount length
  const displayInputLabels = [...inputLabels, ...Array(Math.max(0, rowCount - inputLabels.length)).fill('')].slice(0, rowCount);
  const displayOutputLabels = [...outputLabels, ...Array(Math.max(0, rowCount - outputLabels.length)).fill('')].slice(0, rowCount);
  const displaySignalRoutes = [...signalRoutes, ...Array(Math.max(0, rowCount - signalRoutes.length)).fill('')].slice(0, rowCount);

  const diagramModel = previewFullXml?.model ?? null;
  const diagramRoutes = debouncedPreviewBuildInput?.routes ?? [];

  const diagramInputLabels = useMemo(() => {
    if (!diagramModel) return [] as string[];
    const base = [...inputLabels, ...Array(Math.max(0, diagramModel.inputs - inputLabels.length)).fill('')].slice(
      0,
      diagramModel.inputs
    );
    return base.map((l, idx) =>
      withPrependedPortIndex(
        applyTextTransformations(l || ''),
        idx,
        prependPortNumber,
        prependPortToInputLabels
      )
    );
  }, [
    diagramModel,
    inputLabels,
    prependPortNumber,
    prependPortToInputLabels,
    whitelistWords,
    shortenLabels,
    removeDoubleLetters,
    separateWordsWithHyphens,
    removeSpaces,
    removeVowels,
    uppercaseStandardize,
    truncateToSpecificLength,
    specificTruncateLength,
    truncateToMaxLength,
  ]);

  const diagramOutputLabels = useMemo(() => {
    if (!diagramModel) return [] as string[];
    const base = [...outputLabels, ...Array(Math.max(0, diagramModel.outputs - outputLabels.length)).fill('')].slice(
      0,
      diagramModel.outputs
    );
    return base.map((l, idx) =>
      withPrependedPortIndex(
        applyTextTransformations(l || ''),
        idx,
        prependPortNumber,
        prependPortToOutputLabels
      )
    );
  }, [
    diagramModel,
    outputLabels,
    prependPortNumber,
    prependPortToOutputLabels,
    whitelistWords,
    shortenLabels,
    removeDoubleLetters,
    separateWordsWithHyphens,
    removeSpaces,
    removeVowels,
    uppercaseStandardize,
    truncateToSpecificLength,
    specificTruncateLength,
    truncateToMaxLength,
  ]);

  return {
    isExplanationOpen,
    setIsExplanationOpen,
    selectedModel,
    setSelectedModel,
    customInputs,
    setCustomInputs,
    customOutputs,
    setCustomOutputs,
    shouldAutoDetect,
    setShouldAutoDetect,
    inputLabels,
    setInputLabels,
    outputLabels,
    setOutputLabels,
    signalRoutes,
    setSignalRoutes,
    rowCount,
    setRowCount,
    maxRows,
    error,
    setError,
    showImportTemplateHelp,
    setShowImportTemplateHelp,
    isGenerating,
    setIsGenerating,
    importMappingOpen,
    setImportMappingOpen,
    importPayload,
    setImportPayload,
    validation,
    setValidation,
    parsedRoutes,
    setParsedRoutes,
    parsedRoutesWithCustomFlag,
    setParsedRoutesWithCustomFlag,
    unmatchedRoutes,
    setUnmatchedRoutes,
    isPreviewOpen,
    setIsPreviewOpen,
    isPreparedOutputOpen,
    setIsPreparedOutputOpen,
    downloadsRef,
    lastAutoMinimizedRef,
    signalTextareaRefs,
    suggestionAppliedRow,
    setSuggestionAppliedRow,
    autocompleteRow,
    setAutocompleteRow,
    autocompleteSuggestions,
    setAutocompleteSuggestions,
    selectedSuggestionIndex,
    setSelectedSuggestionIndex,
    autocompleteRef,
    selectionStart,
    setSelectionStart,
    selectionEnd,
    setSelectionEnd,
    isSelecting,
    setIsSelecting,
    exampleSelectKey,
    setExampleSelectKey,
    showFirstVisitHint,
    setShowFirstVisitHint,
    isPasteHelpOpen,
    setIsPasteHelpOpen,
    isQuickHelpOpen,
    setIsQuickHelpOpen,
    prependPortNumber,
    setPrependPortNumber,
    prependPortToInputLabels,
    setPrependPortToInputLabels,
    prependPortToOutputLabels,
    setPrependPortToOutputLabels,
    uppercaseStandardize,
    setUppercaseStandardize,
    fillEmptyLabels,
    setFillEmptyLabels,
    fillEmptyOutputsParallel,
    setFillEmptyOutputsParallel,
    fillEmptyOutputsSpecific,
    setFillEmptyOutputsSpecific,
    specificInputRoute,
    setSpecificInputRoute,
    truncateToMaxLength,
    setTruncateToMaxLength,
    truncateToSpecificLength,
    setTruncateToSpecificLength,
    specificTruncateLength,
    setSpecificTruncateLength,
    shortenLabels,
    setShortenLabels,
    removeVowels,
    setRemoveVowels,
    removeDoubleLetters,
    setRemoveDoubleLetters,
    removeSpaces,
    setRemoveSpaces,
    separateWordsWithHyphens,
    setSeparateWordsWithHyphens,
    whitelistWords,
    setWhitelistWords,
    detectModelFromData,
    debouncedInputLabels,
    debouncedOutputLabels,
    debouncedSignalRoutes,
    detectedModel,
    memoizedParseResult,
    deviceCalloutPorts,
    handleKeyDown,
    handlePaste,
    removeDoubleLettersFromText,
    removeVowelsFromText,
    separateWordsWithHyphensFromText,
    applyTextTransformations,
    getAutocompleteSuggestions,
    handleInputChange,
    handleCellFocus,
    handleCellMouseDown,
    handleCellMouseEnter,
    isCellSelected,
    handleSuggestionClick,
    handleUnmatchedRouteClick,
    handleGridReset,
    applyAutocompleteSuggestion,
    handleAutocompleteKeyDown,
    handleDownloadFile,
    handleGenerateXml,
    handleGenerateLabels,
    handleGenerateBoth,
    pushMappedRowsToGrid,
    openImportWizard,
    applyBundledExample,
    dismissFirstVisitHint,
    hasGridData,
    showOnboardingEmptyState,
    previewBuildInput,
    debouncedPreviewBuildInput,
    previewFullXml,
    xmlStructureValidation,
    displayInputLabels,
    displayOutputLabels,
    displaySignalRoutes,
    diagramModel,
    diagramRoutes,
    diagramInputLabels,
    diagramOutputLabels,
    fileImportHint,
    urlImportHint,
    isFileImporting,
    isUrlImporting,
    sheetPickerOpen,
    sheetPickerSheets,
    onSheetPickerOpenChange,
    handleFileUpload,
    handleUrlImport,
    handleSheetPicked,
  };
}

export type VideohubWorkspace = ReturnType<typeof useVideohubWorkspace>;
