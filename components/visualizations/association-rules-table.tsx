'use client';

import { useState } from 'react';
import { AssociationRule } from '@/lib/algorithms';
import { ChevronDown, ChevronUp, Download, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AssociationRulesTableProps {
  rules: AssociationRule[];
}

export default function AssociationRulesTable({
  rules,
}: AssociationRulesTableProps) {
  const [sortBy, setSortBy] = useState<'lift' | 'confidence' | 'support'>(
    'lift'
  );
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = [...rules].sort((a, b) => {
    let aVal, bVal;
    if (sortBy === 'lift') {
      aVal = a.lift;
      bVal = b.lift;
    } else if (sortBy === 'confidence') {
      aVal = a.confidence;
      bVal = b.confidence;
    } else {
      aVal = a.support;
      bVal = b.support;
    }

    return sortAsc ? aVal - bVal : bVal - aVal;
  });

  const exportCSV = () => {
    const headers = [
      'Antecedent',
      'Consequent',
      'Support %',
      'Confidence %',
      'Lift',
      'Leverage',
    ];
    const rows = rules.map((rule) => [
      `"${rule.antecedent.join(', ')}"`,
      `"${rule.consequent.join(', ')}"`,
      (rule.support * 100).toFixed(2),
      (rule.confidence * 100).toFixed(2),
      rule.lift.toFixed(2),
      rule.leverage.toFixed(4),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'association-rules.csv';
    a.click();
  };

  const getLiftColor = (lift: number) => {
    if (lift >= 2) return 'text-green-500';
    if (lift >= 1.5) return 'text-blue-500';
    if (lift >= 1) return 'text-yellow-500';
    return 'text-gray-500';
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-foreground">
          Association Rules ({rules.length})
        </h3>
        <Button
          onClick={exportCSV}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-foreground">
                Rule
              </th>
              <th
                onClick={() => {
                  setSortBy('support');
                  setSortAsc(sortBy === 'support' ? !sortAsc : false);
                }}
                className="text-right py-3 px-4 font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Support{' '}
                  {sortBy === 'support' && (
                    sortAsc ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )
                  )}
                </div>
              </th>
              <th
                onClick={() => {
                  setSortBy('confidence');
                  setSortAsc(sortBy === 'confidence' ? !sortAsc : false);
                }}
                className="text-right py-3 px-4 font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Confidence{' '}
                  {sortBy === 'confidence' && (
                    sortAsc ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )
                  )}
                </div>
              </th>
              <th
                onClick={() => {
                  setSortBy('lift');
                  setSortAsc(sortBy === 'lift' ? !sortAsc : false);
                }}
                className="text-right py-3 px-4 font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Lift{' '}
                  {sortBy === 'lift' && (
                    sortAsc ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, 100).map((rule, idx) => (
              <tr
                key={idx}
                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex flex-wrap gap-1">
                      {rule.antecedent.map((item, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center px-2 py-1 rounded-md bg-primary/20 text-primary text-xs font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex flex-wrap gap-1">
                      {rule.consequent.map((item, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center px-2 py-1 rounded-md bg-accent/20 text-accent text-xs font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </td>
                <td className="text-right py-3 px-4">
                  <span className="text-muted-foreground">
                    {(rule.support * 100).toFixed(2)}%
                  </span>
                </td>
                <td className="text-right py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${rule.confidence * 100}%` }}
                      />
                    </div>
                    <span className="font-semibold text-foreground min-w-10 text-right">
                      {(rule.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </td>
                <td className="text-right py-3 px-4">
                  <span
                    className={`font-bold ${getLiftColor(rule.lift)}`}
                  >
                    {rule.lift.toFixed(2)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rules.length > 100 && (
        <p className="text-xs text-muted-foreground">
          Showing first 100 of {rules.length} rules
        </p>
      )}

      {/* Lift Legend */}
      <div className="p-4 bg-muted/20 border border-border rounded-lg space-y-2">
        <h4 className="text-sm font-semibold text-foreground">
          Lift Interpretation
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-muted-foreground">Lift &gt; 2 (Very Strong)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-muted-foreground">Lift 1.5-2 (Strong)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-muted-foreground">Lift 1-1.5 (Moderate)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-gray-500" />
            <span className="text-muted-foreground">Lift &lt; 1 (Weak)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
