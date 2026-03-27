'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export interface SheetPickItem {
  name: string;
  index: number;
  hasData: boolean;
}

export interface MultiSheetPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sheets: SheetPickItem[];
  onChoose: (sheetIndex: number) => void;
}

export function MultiSheetPickerDialog({
  open,
  onOpenChange,
  sheets,
  onChoose,
}: MultiSheetPickerDialogProps) {
  const usable = sheets.filter((s) => s.hasData);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose a worksheet</DialogTitle>
          <DialogDescription>
            This workbook has multiple sheets. Pick the one that contains your Input / Output / Route table. You can
            also export a single sheet as CSV from Excel or Google Sheets and import that instead.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
          {usable.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sheets with data were detected.</p>
          ) : (
            usable.map((s) => (
              <Button
                key={s.index}
                type="button"
                variant="outline"
                className="justify-start h-auto py-2 px-3"
                onClick={() => onChoose(s.index)}
              >
                <span className="text-left">
                  <span className="font-medium block">{s.name}</span>
                  <span className="text-xs text-muted-foreground">Sheet index {s.index + 1}</span>
                </span>
              </Button>
            ))
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
