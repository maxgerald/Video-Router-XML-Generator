'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { suggestColumnMapping } from '@/lib/parseCsv';

const SESSION_KEY = 'videohub-import-column-mapping';

export interface ColumnMapping {
  input: string;
  output: string;
  label?: string;
}

export interface ImportMappingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  headers: string[];
  rows: Array<Record<string, string>>;
  onApply: (mapping: ColumnMapping) => void;
}

function loadStoredMapping(headers: string[]): ColumnMapping | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as ColumnMapping;
    if (!p.input || !p.output) return null;
    if (!headers.includes(p.input) || !headers.includes(p.output)) return null;
    if (p.label && !headers.includes(p.label)) {
      return { input: p.input, output: p.output, label: undefined };
    }
    return p;
  } catch {
    return null;
  }
}

export function ImportMappingModal({
  open,
  onOpenChange,
  headers,
  rows,
  onApply,
}: ImportMappingModalProps) {
  const suggested = useMemo(() => suggestColumnMapping(headers), [headers]);

  const [mapping, setMapping] = useState<ColumnMapping>({
    input: '',
    output: '',
    label: '',
  });

  useEffect(() => {
    if (!open || headers.length === 0) return;
    const stored = loadStoredMapping(headers);
    setMapping({
      input: stored?.input || suggested.input || '',
      output: stored?.output || suggested.output || '',
      label: stored?.label || suggested.label || '',
    });
  }, [open, headers, suggested.input, suggested.output, suggested.label]);

  const previewRows = rows.slice(0, 10);

  const valid =
    Boolean(mapping.input && mapping.output) && mapping.input !== mapping.output;

  const handleApply = () => {
    if (!valid) return;
    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          input: mapping.input,
          output: mapping.output,
          label: mapping.label || undefined,
        })
      );
    } catch {
      // ignore quota / private mode
    }
    onApply({
      input: mapping.input,
      output: mapping.output,
      label: mapping.label || undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Map columns</DialogTitle>
          <DialogDescription>
            Choose which columns become <strong>Input labels</strong>, <strong>Output labels</strong>, and optional{' '}
            <strong>Signal / route</strong>. The first 10 rows are shown for a quick sanity check.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label>Input column</Label>
            <Select
              value={mapping.input || undefined}
              onValueChange={(v) => setMapping((m) => ({ ...m, input: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select column" />
              </SelectTrigger>
              <SelectContent>
                {headers.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Output column</Label>
            <Select
              value={mapping.output || undefined}
              onValueChange={(v) => setMapping((m) => ({ ...m, output: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select column" />
              </SelectTrigger>
              <SelectContent>
                {headers.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Signal / route (optional)</Label>
            <Select
              value={mapping.label || '__none__'}
              onValueChange={(v) => setMapping((m) => ({ ...m, label: v === '__none__' ? '' : v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="None" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {headers.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {!valid && (
          <p className="text-sm text-destructive">Pick two different columns for input and output.</p>
        )}

        <div className="border rounded-md overflow-hidden max-h-[220px] overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">#</TableHead>
                <TableHead>Input preview</TableHead>
                <TableHead>Output preview</TableHead>
                <TableHead>Route preview</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewRows.map((row, i) => (
                <TableRow key={i}>
                  <TableCell className="text-muted-foreground text-xs">{i + 1}</TableCell>
                  <TableCell className="text-xs max-w-[140px] truncate" title={mapping.input ? row[mapping.input] : ''}>
                    {mapping.input ? row[mapping.input] || '—' : '—'}
                  </TableCell>
                  <TableCell className="text-xs max-w-[140px] truncate" title={mapping.output ? row[mapping.output] : ''}>
                    {mapping.output ? row[mapping.output] || '—' : '—'}
                  </TableCell>
                  <TableCell className="text-xs max-w-[140px] truncate" title={mapping.label ? row[mapping.label] : ''}>
                    {mapping.label ? row[mapping.label] || '—' : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleApply} disabled={!valid}>
            Apply to grid
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
