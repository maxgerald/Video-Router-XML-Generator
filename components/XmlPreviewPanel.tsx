'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronDown, ChevronUp, Copy, CheckCircle, AlertTriangle, Code2 } from 'lucide-react';
import type { XMLValidationResult } from '@/lib/buildVideohubXml';
import { tokenizeXmlForPreview } from '@/lib/xmlPreviewTokens';

const PREVIEW_SIZE_LIMIT = 500 * 1024;
const PREVIEW_SLICE_CHARS = 450 * 1024;

export interface XmlPreviewPanelProps {
  fullXml: string | null;
  xmlValidation: XMLValidationResult | null;
  defaultOpen?: boolean;
}

function tokenClass(type: string): string {
  switch (type) {
    case 'tag':
      return 'text-sky-700 dark:text-sky-300';
    case 'comment':
      return 'text-amber-800 dark:text-amber-400';
    default:
      return 'text-foreground';
  }
}

export default function XmlPreviewPanel({
  fullXml,
  xmlValidation,
  defaultOpen = true,
}: XmlPreviewPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  const displayXml = useMemo(() => {
    if (!fullXml) return '';
    if (fullXml.length <= PREVIEW_SIZE_LIMIT) return fullXml;
    return (
      fullXml.slice(0, PREVIEW_SLICE_CHARS) +
      `\n<!-- Preview truncated: file is ${Math.round(fullXml.length / 1024)} KB; download for the full XML. -->`
    );
  }, [fullXml]);

  const lineCount = fullXml ? fullXml.split('\n').length : 0;
  const sizeTruncated = fullXml ? fullXml.length > PREVIEW_SIZE_LIMIT : false;

  const handleCopy = useCallback(async () => {
    if (!fullXml) return;
    try {
      await navigator.clipboard.writeText(fullXml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [fullXml]);

  if (!fullXml) {
    return null;
  }

  const tokens = tokenizeXmlForPreview(displayXml);

  return (
    <Card className="border-violet-200 dark:border-violet-900 bg-violet-50/40 dark:bg-violet-950/20">
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-violet-600 dark:text-violet-400 shrink-0" />
            <div>
              <CardTitle className="text-base">Generated XML preview</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Same document as <strong>Download XML</strong> (debounced). Lines: {lineCount}
                {sizeTruncated ? ' · preview text truncated for size' : ''}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {xmlValidation && (
              <Badge variant={xmlValidation.isValid ? 'default' : 'destructive'} className="gap-1">
                {xmlValidation.isValid ? (
                  <>
                    <CheckCircle className="h-3 w-3" />
                    validateGeneratedXML OK
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3 w-3" />
                    {xmlValidation.errors.length} issue{xmlValidation.errors.length !== 1 ? 's' : ''}
                  </>
                )}
              </Badge>
            )}
            <Button type="button" size="sm" variant="outline" onClick={handleCopy} disabled={!fullXml}>
              <Copy className="h-3.5 w-3.5 mr-1.5" />
              {copied ? 'Copied' : 'Copy XML'}
            </Button>
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? 'Collapse XML preview' : 'Expand XML preview'}
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-sm hover:bg-accent"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </CardHeader>
      {open && (
        <CardContent className="pt-0 space-y-2">
          {xmlValidation && !xmlValidation.isValid && xmlValidation.errors.length > 0 && (
            <ul className="text-xs text-destructive max-h-24 overflow-y-auto list-disc list-inside space-y-0.5">
              {xmlValidation.errors.slice(0, 6).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
              {xmlValidation.errors.length > 6 && (
                <li>…and {xmlValidation.errors.length - 6} more</li>
              )}
            </ul>
          )}
          <div className="max-h-[min(420px,50vh)] overflow-auto rounded-md border bg-muted/40 p-3">
            <pre className="text-[11px] leading-relaxed font-mono whitespace-pre-wrap break-all m-0">
              {tokens.map((tok, idx) => (
                <span key={idx} className={tokenClass(tok.type)}>
                  {tok.value}
                </span>
              ))}
            </pre>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
