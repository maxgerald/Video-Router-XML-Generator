'use client';

import { AlertCircle, CheckCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { UnifiedImport } from '@/components/UnifiedImport';
import { ImportMappingModal } from '@/components/ImportMappingModal';
import { MultiSheetPickerDialog } from '@/components/MultiSheetPickerDialog';
import { DataWarnings } from '@/components/DataWarnings';
import { dataWarningsFromMappingMessages } from '@/lib/dataWarningsFromMapping';
import { TemplateDownload } from '@/components/TemplateDownload';
import { DeviceModelSelector } from '@/components/workspace/DeviceModelSelector';
import { DownloadActions } from '@/components/workspace/DownloadActions';
import { ThreeColumnGrid } from '@/components/workspace/ThreeColumnGrid';
import { isDefaultGridLabel } from '@/lib/gridDefaultLabels';
import {
  LiveParsingPreview,
  ModificationPanel,
  PreparedOutputPreview,
  XmlRoutingPreviewSection,
} from '@/components/workspace/PreviewPanels';
import type { VideohubWorkspace } from './useVideohubWorkspaceState';

export function HomePageView(props: VideohubWorkspace) {
  const {
    isExplanationOpen,
    setIsExplanationOpen,
    selectedModel,
    setSelectedModel,
    customInputs,
    setCustomInputs,
    customOutputs,
    setCustomOutputs,
    setShouldAutoDetect,
    inputLabels,
    outputLabels,
    signalRoutes,
    rowCount,
    maxRows,
    error,
    setError,
    showImportTemplateHelp,
    setShowImportTemplateHelp,
    isGenerating,
    importMappingOpen,
    setImportMappingOpen,
    importPayload,
    setImportPayload,
    validation,
    parsedRoutes,
    parsedRoutesWithCustomFlag,
    unmatchedRoutes,
    isPreviewOpen,
    setIsPreviewOpen,
    isPreparedOutputOpen,
    setIsPreparedOutputOpen,
    downloadsRef,
    signalTextareaRefs,
    suggestionAppliedRow,
    autocompleteRow,
    setAutocompleteRow,
    autocompleteSuggestions,
    setAutocompleteSuggestions,
    selectedSuggestionIndex,
    setSelectedSuggestionIndex,
    autocompleteRef,
    isSelecting,
    exampleSelectKey,
    showFirstVisitHint,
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
    detectedModel,
    deviceCalloutPorts,
    handleKeyDown,
    handlePaste,
    applyTextTransformations,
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
    handleGenerateXml,
    handleGenerateLabels,
    handleGenerateBoth,
    pushMappedRowsToGrid,
    applyBundledExample,
    dismissFirstVisitHint,
    showOnboardingEmptyState,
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
  } = props;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <a
        href="#load-example-select"
        className="absolute left-[-9999px] top-0 z-50 rounded bg-background px-3 py-2 text-sm shadow outline-none ring-2 ring-ring focus:left-4 focus:top-4"
      >
        Skip to load example
      </a>

      {showFirstVisitHint && (
        <div
          className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
          role="status"
        >
          <p className="flex-1 text-muted-foreground">
            <span className="font-medium text-foreground">First visit?</span> Try{' '}
            <strong>Load example</strong> below to see a full grid, or import your own CSV. Nothing is uploaded until you generate a file.
          </p>
          <Button type="button" variant="secondary" size="sm" className="shrink-0" onClick={dismissFirstVisitHint}>
            Got it
          </Button>
        </div>
      )}

      {/* Header/Explanation Section - Expanded by default */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader 
          className="py-2 cursor-pointer hover:bg-primary/10 transition-colors"
          onClick={() => setIsExplanationOpen(!isExplanationOpen)}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <CardTitle className="text-2xl">Videohub XML Builder</CardTitle>
              <CardDescription className="text-sm mt-1">
                Convert your video production Input & Output table into a Blackmagic Videohub routing XML file ready for import.
            </CardDescription>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsQuickHelpOpen((v) => !v);
                }}
              >
                Quick help
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="ml-1"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExplanationOpen(!isExplanationOpen);
                }}
                aria-expanded={isExplanationOpen}
                aria-label={isExplanationOpen ? 'Collapse full instructions' : 'Expand full instructions'}
              >
                {isExplanationOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          </CardHeader>
        {isQuickHelpOpen && (
          <CardContent className="pt-0 pb-3 space-y-2 text-sm text-muted-foreground border-b border-primary/10">
            <p className="font-medium text-foreground">At a glance</p>
            <ul className="list-disc list-inside space-y-1 ml-1">
              <li>Choose your Videohub size or load a sample grid to explore.</li>
              <li>Use three columns: input names, output names, and routes such as <span className="font-mono text-xs">1 → 1</span>.</li>
              <li>Import a file or paste from Excel (tabs map to columns).</li>
              <li>Resolve warnings if shown, then download XML for your router.</li>
              <li>Your table stays in this browser unless you use a URL import.</li>
            </ul>
          </CardContent>
        )}
        {isExplanationOpen && (
          <CardContent className="space-y-3">
            <div className="flex items-start space-x-2 text-sm text-muted-foreground">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium mb-1">How to use:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Select your Videohub model below</li>
                  <li>Paste or type your Input Labels, Output Labels, and Signal/Route data into the three columns</li>
                  <li>The fields will automatically expand to match your data (up to 496 rows)</li>
                  <li>Click Generate XML to download your routing file</li>
                </ol>
              </div>
            </div>
            <div className="flex items-start space-x-2 text-sm text-muted-foreground">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium mb-1">Column Details:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>Input Labels:</strong> Defaults to {'"'}Input 01{'"'}, {'"'}Input 02{'"'}, etc. Paste your input labels or numbers</li>
                  <li><strong>Output Labels:</strong> Defaults to {'"'}Output 01{'"'}, {'"'}Output 02{'"'}, etc. Paste your output labels or numbers</li>
                  <li><strong>Signal/Route:</strong> Optional route descriptions (no defaults)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        )}
        </Card>

      {/* Unified Import */}
      <UnifiedImport 
        onFileSelect={handleFileUpload}
        onUrlImport={handleUrlImport}
        isFileLoading={isFileImporting}
        isUrlLoading={isUrlImporting}
        fileLoadingHint={fileImportHint}
        urlLoadingHint={urlImportHint}
        domIds={{
          card: 'import-data-card',
          urlInput: 'import-url-input',
          urlSubmit: 'import-url-submit',
          browseButton: 'import-browse',
        }}
      />

      <ImportMappingModal
        open={importMappingOpen}
        onOpenChange={setImportMappingOpen}
        headers={importPayload?.headers ?? []}
        rows={importPayload?.rows ?? []}
        onApply={(mapping) => {
          if (!importPayload) return;
          pushMappedRowsToGrid(importPayload.rows, mapping);
          setImportPayload(null);
        }}
      />

      <MultiSheetPickerDialog
        open={sheetPickerOpen}
        onOpenChange={onSheetPickerOpenChange}
        sheets={sheetPickerSheets}
        onChoose={(idx) => void handleSheetPicked(idx)}
      />

      {showOnboardingEmptyState && (
        <Card className="border-dashed">
          <CardHeader className="py-3">
            <CardTitle className="text-base">Start from a sample or template</CardTitle>
            <CardDescription>
              Your grid is empty. Load example data, start with one blank row, or download the CSV template (three columns: Input Labels, Output
              Labels, Signal/Route).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row flex-wrap gap-2 pt-0">
            <Button type="button" variant="default" size="sm" onClick={() => applyBundledExample('8x8')}>
              Load 8×8 example
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => applyBundledExample('12x12')}>
              Load 12×12 example
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => applyBundledExample('40x40')}>
              Load 40×40 example
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => applyBundledExample('blank')}>
              Blank row
            </Button>
            <Button type="button" variant="outline" size="sm" asChild>
              <a href="/templates/videohub-template.csv" download>
                Download CSV template
              </a>
            </Button>
          </CardContent>
        </Card>
      )}

      <DeviceModelSelector
        exampleSelectKey={exampleSelectKey}
        onLoadExample={applyBundledExample}
        selectedModel={selectedModel}
        onSelectModel={(value) => {
          setSelectedModel(value);
          setShouldAutoDetect(false);
        }}
        customInputs={customInputs}
        customOutputs={customOutputs}
        onCustomInputsChange={setCustomInputs}
        onCustomOutputsChange={setCustomOutputs}
        detectedModel={detectedModel}
        parsedMaxInputPort={deviceCalloutPorts.parsedMaxInputPort}
        parsedMaxOutputPort={deviceCalloutPorts.parsedMaxOutputPort}
        inputLabelCount={inputLabels.length}
        outputLabelCount={outputLabels.length}
      />

      <ThreeColumnGrid
        displayInputLabels={displayInputLabels}
        displayOutputLabels={displayOutputLabels}
        displaySignalRoutes={displaySignalRoutes}
        rowCount={rowCount}
        maxRows={maxRows}
        isPasteHelpOpen={isPasteHelpOpen}
        onTogglePasteHelp={() => setIsPasteHelpOpen((v) => !v)}
        onReset={handleGridReset}
        unmatchedRoutes={unmatchedRoutes}
        isSelecting={isSelecting}
        isCellSelected={isCellSelected}
        onCellMouseDown={handleCellMouseDown}
        onCellMouseEnter={handleCellMouseEnter}
        onInputChange={handleInputChange}
        onCellFocus={handleCellFocus}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onAutocompleteKeyDown={handleAutocompleteKeyDown}
        autocompleteRow={autocompleteRow}
        autocompleteSuggestions={autocompleteSuggestions}
        selectedSuggestionIndex={selectedSuggestionIndex}
        onSelectedSuggestionIndexChange={setSelectedSuggestionIndex}
        onApplyAutocompleteSuggestion={applyAutocompleteSuggestion}
        setAutocompleteRow={setAutocompleteRow}
        setAutocompleteSuggestions={setAutocompleteSuggestions}
        signalTextareaRefs={signalTextareaRefs}
        autocompleteRef={autocompleteRef}
      />

      <LiveParsingPreview
        parsedRoutes={parsedRoutes}
        signalRoutes={signalRoutes}
        unmatchedRoutes={unmatchedRoutes}
        suggestionAppliedRow={suggestionAppliedRow}
        isPreviewOpen={isPreviewOpen}
        onTogglePreview={() => setIsPreviewOpen((prev) => !prev)}
        onUnmatchedRouteClick={handleUnmatchedRouteClick}
        onSuggestionClick={handleSuggestionClick}
      />

      {/* Validation Results */}
      {validation && validation.warnings.length > 0 && (
        <DataWarnings warnings={dataWarningsFromMappingMessages(validation.warnings)} />
      )}
      {validation && (
        <Card className={validation.isValid ? 'border-green-500' : 'border-yellow-500'}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                {validation.isValid ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-green-600 font-medium">
                      {validation.validRoutes.length} route{validation.validRoutes.length !== 1 ? 's' : ''} ready
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                    <span className="text-yellow-600 font-medium">Validation Issues Found</span>
                  </>
                )}
              </div>
              {/* Success Alert when suggestion is applied */}
              {suggestionAppliedRow !== null && (
                <div className="px-3 py-1.5 bg-green-100 border border-green-300 rounded animate-fade-in-slide-down">
                  <p className="text-green-800 font-medium text-xs flex items-center whitespace-nowrap">
                    <span className="mr-1.5">✓</span>
                    Suggestion Applied
                  </p>
                </div>
              )}
            </div>
            

            {(() => {
              // Show neutral info when labels are present but Signal/Route is missing
              const hasSignal = signalRoutes.some(r => {
                const t = (r || '').trim();
                return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
              });
              const hasAnyLabels = inputLabels.some(v => (v || '').trim()) || outputLabels.some(v => (v || '').trim());
              if (!hasSignal && hasAnyLabels) {
                return (
                  <div className="mt-3 p-2 bg-blue-50 rounded text-sm">
                    <p className="font-medium text-blue-800">Routes Not Provided Yet</p>
                    <div className="text-blue-700 mt-1">
                      Labels can be exported now. XML will be a 1→1 routing table (Input N → Output N) until Signal/Route data is provided.
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {(() => {
              const hasSignalOnly = (() => {
                const hasSignal = signalRoutes.some(r => {
                  const t = (r || '').trim();
                  return t && !(/^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t));
                });
                const hasRealInputs = inputLabels.some((v, idx) => {
                  const t = (v || '').trim();
                  if (!t) return false;
                  if (t.toUpperCase() === t && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t)) return false;
                  return !isDefaultGridLabel(t, idx, 'input');
                });
                return hasSignal && !hasRealInputs;
              })();
              if (hasSignalOnly) {
                return (
                  <div className="mt-3 p-2 bg-blue-50 rounded text-sm">
                    <p className="font-medium text-blue-800">Waiting for Labels</p>
                    <div className="text-blue-700 mt-1">
                      Signal/Route data found. Paste or type Input Labels (and optionally Output Labels) to match routes. XML will be 1→1 until routes are matched.
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Errors Box - Full Width, Only when errors exist */}
            {validation && validation.errors.length > 0 && (
              <div className="mt-3 p-2 bg-red-50 rounded text-sm">
                <p className="font-medium text-red-800 mb-2">Errors:</p>
                <div className="text-red-700 space-y-1 max-h-64 overflow-y-auto">
                  {validation.errors.slice(0, 10).map((err: string, i: number) => {
                    // Check if this is an unmatched route error
                    const unmatchedMatch = err.match(/Row (\d+): Signal\/Route "([^"]+)" could not be matched/);
                    if (unmatchedMatch) {
                      const rowNum = parseInt(unmatchedMatch[1]);
                      const signalRoute = unmatchedMatch[2];
                      const unmatchedRoute = unmatchedRoutes.find(ur => ur.originalRow === rowNum);
                      return (
                        <div key={i} className="text-xs">
                          <div 
                            className="font-medium cursor-pointer hover:underline"
                            onClick={() => handleUnmatchedRouteClick(rowNum - 1)}
                          >
                            • Row {rowNum}: {'"'}{signalRoute}{'"'} could not be matched
                          </div>
                          {unmatchedRoute && unmatchedRoute.closestMatches.length > 0 && (
                            <div className="text-red-600 ml-2 mt-1">
                              {suggestionAppliedRow === rowNum - 1 ? (
                                <span className="text-green-600 font-medium">Route Data Applied</span>
                              ) : (
                                <>
                                  Suggestions:{' '}
                                  {unmatchedRoute.closestMatches.slice(0, 3).map((m, midx) => (
                                    <span key={midx}>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSuggestionClick(rowNum - 1, m.label);
                                        }}
                                        className="text-blue-600 hover:text-blue-800 hover:underline font-medium cursor-pointer"
                                      >
                                        {'"'}{m.label}{'"'}
                                      </button>
                                      {midx < unmatchedRoute.closestMatches.slice(0, 3).length - 1 && ', '}
                                    </span>
                                  ))}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return <div key={i}>• {err}</div>;
                  })}
                  {validation.errors.length > 10 && (
                    <div className="text-xs text-red-600">
                      ... and {validation.errors.length - 10} more error{validation.errors.length - 10 !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Summary and Modifications - Side by Side */}
            {validation && validation.validRoutes.length > 0 && (
              <div className="mt-3 flex gap-4">
                {/* Summary - Half Width */}
                <div className="w-1/2 p-2 bg-green-50 rounded text-sm">
                  <p className="font-medium text-green-800">Summary:</p>
                  <div className="text-green-700 space-y-1 mt-1">
                    {(() => {
                      const totalCount = validation?.validRoutes.length || 0;
                      // Count custom routes (routes where Signal/Route matched an Input Label)
                      const customRoutes = parsedRoutesWithCustomFlag.filter(r => r.isCustom).length;
                      // Count non-custom routes (1-to-1 routes or routes where Signal/Route couldn't be matched)
                      const nonCustomRoutes = parsedRoutesWithCustomFlag.filter(r => !r.isCustom).length;
                      
                      // Determine how non-custom routes will be filled
                      let nonCustomRouteDetail = '';
                      if (nonCustomRoutes > 0) {
                        if (fillEmptyOutputsSpecific && specificInputRoute) {
                          const inputNum = parseInt(specificInputRoute);
                          if (!isNaN(inputNum) && inputNum > 0) {
                            nonCustomRouteDetail = `filled with Input ${inputNum}`;
                          } else {
                            nonCustomRouteDetail = 'filled with 1-to-1 default';
                          }
                        } else if (fillEmptyOutputsParallel) {
                          nonCustomRouteDetail = 'filled with 1-to-1 default';
                        } else {
                          nonCustomRouteDetail = 'will not be filled (empty)';
                        }
                      }
                      
                      return (
                        <>
                          {customRoutes > 0 && (
                            <div>• {customRoutes} custom route{customRoutes !== 1 ? 's' : ''} (from Signal/Route data)</div>
                          )}
                          {nonCustomRoutes > 0 && (
                            <div>• {nonCustomRoutes} non-custom route{nonCustomRoutes !== 1 ? 's' : ''} {nonCustomRouteDetail}</div>
                          )}
                          {totalCount > 0 && (
                            <div className="text-xs text-green-600 mt-1 pt-1 border-t border-green-200">
                              Total: {totalCount} route{totalCount !== 1 ? 's' : ''} ready to generate
                            </div>
                          )}
                          {unmatchedRoutes.length > 0 && (
                            <div className="text-xs text-red-600 mt-2 pt-2 border-t border-red-200">
                              <div className="font-medium mb-1">Unmatched Routes ({unmatchedRoutes.length}):</div>
                              <div className="space-y-1 max-h-32 overflow-y-auto">
                                {unmatchedRoutes.slice(0, 5).map((ur, idx) => (
                                  <div key={idx} className="text-xs">
                                    <div 
                                      className="font-medium cursor-pointer hover:underline"
                                      onClick={() => handleUnmatchedRouteClick(ur.originalRow - 1)}
                                    >
                                      Row {ur.originalRow}: {'"'}{ur.signalRoute}{'"'}
                                    </div>
                                    {ur.closestMatches.length > 0 && (
                                      <div className="text-red-500 ml-2">
                                        {suggestionAppliedRow === ur.originalRow - 1 ? (
                                          <span className="text-green-600 font-medium">Route Data Applied</span>
                                        ) : (
                                          <>
                                            Suggestions:{' '}
                                            {ur.closestMatches.slice(0, 3).map((m, midx) => (
                                              <span key={midx}>
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSuggestionClick(ur.originalRow - 1, m.label);
                                                  }}
                                                  className="text-blue-600 hover:text-blue-800 hover:underline font-medium cursor-pointer"
                                                >
                                                  {'"'}{m.label}{'"'}
                                                </button>
                                                {midx < ur.closestMatches.slice(0, 3).length - 1 && ', '}
                                              </span>
                                            ))}
                                          </>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                ))}
                                {unmatchedRoutes.length > 5 && (
                                  <div className="text-xs text-red-500">
                                    ... and {unmatchedRoutes.length - 5} more unmatched route{unmatchedRoutes.length - 5 !== 1 ? 's' : ''}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                    {validation && (() => {
                      // Count labeled inputs/outputs directly from columns, excluding headers and defaults
                      const countLabeled = (arr: string[], col: 'input' | 'output') =>
                        arr.filter((v, idx) => {
                          const t = (v || '').trim();
                          if (!t) return false;
                          if (t.toUpperCase() === t && /^(SIGNAL\/?SOURCE|DESTINATION|INPUT\s+LABEL|OUTPUT\s+LABEL|SIGNAL\/?ROUTE|ROUTE|LABEL)$/i.test(t)) return false;
                          return col === 'input' ? !isDefaultGridLabel(t, idx, 'input') : !isDefaultGridLabel(t, idx, 'output');
                        }).length;
                      const labeledInputs = countLabeled(inputLabels, 'input');
                      const labeledOutputs = countLabeled(outputLabels, 'output');
                      return (
                        <>
                          <div>• {labeledInputs} Labeled Input{labeledInputs !== 1 ? 's' : ''}</div>
                          <div>• {labeledOutputs} Labeled Output{labeledOutputs !== 1 ? 's' : ''}</div>
                        </>
                      );
                    })()}
                  </div>
                </div>

                <ModificationPanel
                  selectedModel={selectedModel}
                  detectedModel={detectedModel}
                  customInputs={customInputs}
                  customOutputs={customOutputs}
                  prependPortNumber={prependPortNumber}
                  setPrependPortNumber={setPrependPortNumber}
                  prependPortToInputLabels={prependPortToInputLabels}
                  setPrependPortToInputLabels={setPrependPortToInputLabels}
                  prependPortToOutputLabels={prependPortToOutputLabels}
                  setPrependPortToOutputLabels={setPrependPortToOutputLabels}
                  uppercaseStandardize={uppercaseStandardize}
                  setUppercaseStandardize={setUppercaseStandardize}
                  fillEmptyLabels={fillEmptyLabels}
                  setFillEmptyLabels={setFillEmptyLabels}
                  fillEmptyOutputsParallel={fillEmptyOutputsParallel}
                  setFillEmptyOutputsParallel={setFillEmptyOutputsParallel}
                  fillEmptyOutputsSpecific={fillEmptyOutputsSpecific}
                  setFillEmptyOutputsSpecific={setFillEmptyOutputsSpecific}
                  specificInputRoute={specificInputRoute}
                  setSpecificInputRoute={setSpecificInputRoute}
                  truncateToMaxLength={truncateToMaxLength}
                  setTruncateToMaxLength={setTruncateToMaxLength}
                  truncateToSpecificLength={truncateToSpecificLength}
                  setTruncateToSpecificLength={setTruncateToSpecificLength}
                  specificTruncateLength={specificTruncateLength}
                  setSpecificTruncateLength={setSpecificTruncateLength}
                  shortenLabels={shortenLabels}
                  setShortenLabels={setShortenLabels}
                  removeVowels={removeVowels}
                  setRemoveVowels={setRemoveVowels}
                  removeDoubleLetters={removeDoubleLetters}
                  setRemoveDoubleLetters={setRemoveDoubleLetters}
                  removeSpaces={removeSpaces}
                  setRemoveSpaces={setRemoveSpaces}
                  separateWordsWithHyphens={separateWordsWithHyphens}
                  setSeparateWordsWithHyphens={setSeparateWordsWithHyphens}
                  whitelistWords={whitelistWords}
                  setWhitelistWords={setWhitelistWords}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {validation && validation.validRoutes.length > 0 && parsedRoutes.length > 0 && (
        <PreparedOutputPreview
          parsedRoutes={parsedRoutes}
          isPreparedOutputOpen={isPreparedOutputOpen}
          onTogglePreparedOutput={() => setIsPreparedOutputOpen((prev) => !prev)}
          applyTextTransformations={applyTextTransformations}
          prependPortNumber={prependPortNumber}
          prependPortToInputLabels={prependPortToInputLabels}
          prependPortToOutputLabels={prependPortToOutputLabels}
        />
      )}

      {previewFullXml && (
        <XmlRoutingPreviewSection
          fullXml={previewFullXml.xml}
          xmlValidation={xmlStructureValidation}
          diagramModel={diagramModel}
          diagramRoutes={diagramRoutes}
          diagramInputLabels={diagramInputLabels}
          diagramOutputLabels={diagramOutputLabels}
        />
      )}

      {/* Error Display - for non-validation errors */}
      {error && !validation && (
        <Card className="border-red-500 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {showImportTemplateHelp && (
        <TemplateDownload
          onTryAgain={() => {
            setError(null);
            setShowImportTemplateHelp(false);
          }}
        />
      )}

      <DownloadActions
        ref={downloadsRef}
        isGenerating={isGenerating}
        selectedModel={selectedModel}
        customInputs={customInputs}
        customOutputs={customOutputs}
        validation={validation}
        onDownloadXml={handleGenerateXml}
        onDownloadLabels={handleGenerateLabels}
        onDownloadBoth={handleGenerateBoth}
      />

      {/* Footer with Privacy Link */}
      <div className="mt-12 pt-6 border-t border-gray-200 text-center">
        <Link 
          href="/privacy" 
          className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          Privacy & Data Security
        </Link>
      </div>
    </div>
  );
}
