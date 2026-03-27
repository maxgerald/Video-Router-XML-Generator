'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Settings, RotateCcw, Layers, Filter, Target } from 'lucide-react';

export interface MappingOptions {
  rangeOrientation: 'columns' | 'rows';
  ignoreVariableRows: boolean;
  variableRowCount: number;
  specificRange: boolean;
  rangeStart: string;
  rangeEnd: string;
}

interface MappingOptionsProps {
  options: MappingOptions;
  onOptionsChange: (options: MappingOptions) => void;
  onSwitchToAdvanced: () => void;
}

export function MappingOptions({ options, onOptionsChange, onSwitchToAdvanced }: MappingOptionsProps) {
  const handleOptionChange = (key: keyof MappingOptions, value: any) => {
    onOptionsChange({
      ...options,
      [key]: value
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Mapping Options</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Configure how your data should be interpreted and processed.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Range Orientation */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <RotateCcw className="h-4 w-4" />
            <Label className="text-sm font-medium">Data Orientation</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="column-based"
              checked={options.rangeOrientation === 'columns'}
              onCheckedChange={(checked) => 
                handleOptionChange('rangeOrientation', checked ? 'columns' : 'rows')
              }
            />
            <Label htmlFor="column-based" className="text-sm">
              Column-based ranges (data flows down columns)
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="row-based"
              checked={options.rangeOrientation === 'rows'}
              onCheckedChange={(checked) => 
                handleOptionChange('rangeOrientation', checked ? 'rows' : 'columns')
              }
            />
            <Label htmlFor="row-based" className="text-sm">
              Row-based ranges (data flows across rows)
            </Label>
          </div>
        </div>


        {/* Variable Rows Handling (only for column-based) */}
        {options.rangeOrientation === 'columns' && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <Label className="text-sm font-medium">Header Row Handling</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="ignore-variable-rows"
                checked={options.ignoreVariableRows}
                onCheckedChange={(checked) => 
                  handleOptionChange('ignoreVariableRows', checked)
                }
              />
              <Label htmlFor="ignore-variable-rows" className="text-sm">
                Ignore variable rows at the top
              </Label>
            </div>
            {options.ignoreVariableRows && (
              <div className="ml-6 space-y-2">
                <Label htmlFor="variable-row-count" className="text-xs text-muted-foreground">
                  Number of rows to skip:
                </Label>
                <Input
                  id="variable-row-count"
                  type="number"
                  min="0"
                  max="10"
                  value={options.variableRowCount}
                  onChange={(e) => handleOptionChange('variableRowCount', parseInt(e.target.value) || 0)}
                  className="w-20"
                />
              </div>
            )}
          </div>
        )}

        {/* Specific Range Selection */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <Label className="text-sm font-medium">Range Selection</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="specific-range"
              checked={options.specificRange}
              onCheckedChange={(checked) => 
                handleOptionChange('specificRange', checked)
              }
            />
            <Label htmlFor="specific-range" className="text-sm">
              Use specific cell range
            </Label>
          </div>
          {options.specificRange && (
            <div className="ml-6 space-y-2">
              <div className="flex items-center space-x-2">
                <Label htmlFor="range-start" className="text-xs text-muted-foreground">
                  Start:
                </Label>
                <Input
                  id="range-start"
                  value={options.rangeStart}
                  onChange={(e) => handleOptionChange('rangeStart', e.target.value)}
                  placeholder="A1"
                  className="w-20"
                />
                <Label htmlFor="range-end" className="text-xs text-muted-foreground">
                  End:
                </Label>
                <Input
                  id="range-end"
                  value={options.rangeEnd}
                  onChange={(e) => handleOptionChange('rangeEnd', e.target.value)}
                  placeholder="Z100"
                  className="w-20"
                />
              </div>
            </div>
          )}
        </div>

        {/* Advanced Mapping Button */}
        <div className="pt-4 border-t">
          <Button
            onClick={onSwitchToAdvanced}
            variant="outline"
            className="w-full"
          >
            <Settings className="h-4 w-4 mr-2" />
            Switch to Advanced Mapping
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            For complex Excel files with multiple sheets and ranges
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
