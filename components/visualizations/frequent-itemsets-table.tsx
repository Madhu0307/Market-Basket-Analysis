'use client';

import { useState } from 'react';
import { FrequentItemset } from '@/lib/algorithms';
import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FrequentItemsetsTableProps {
  itemsets: FrequentItemset[];
}

export default function FrequentItemsetsTable({
  itemsets,
}: FrequentItemsetsTableProps) {
  const [sortBy, setSortBy] = useState<'support' | 'count' | 'size'>('support');
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = [...itemsets].sort((a, b) => {
    let aVal, bVal;
    if (sortBy === 'support') {
      aVal = a.support;
      bVal = b.support;
    } else if (sortBy === 'count') {
      aVal = a.count;
      bVal = b.count;
    } else {
      aVal = a.items.length;
      bVal = b.items.length;
    }

    return sortAsc ? aVal - bVal : bVal - aVal;
  });

  const exportCSV = () => {
    const headers = ['Items', 'Size', 'Count', 'Support %'];
    const rows = itemsets.map((item) => [
      `"${item.items.join(', ')}"`,
      item.items.length,
      item.count,
      (item.support * 100).toFixed(2),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'frequent-itemsets.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-foreground">
          Frequent Itemsets ({itemsets.length})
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
                Items
              </th>
              <th
                onClick={() => {
                  setSortBy('size');
                  setSortAsc(sortBy === 'size' ? !sortAsc : false);
                }}
                className="text-right py-3 px-4 font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Size{' '}
                  {sortBy === 'size' && (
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
                  setSortBy('count');
                  setSortAsc(sortBy === 'count' ? !sortAsc : false);
                }}
                className="text-right py-3 px-4 font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Count{' '}
                  {sortBy === 'count' && (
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
                  setSortBy('support');
                  setSortAsc(sortBy === 'support' ? !sortAsc : false);
                }}
                className="text-right py-3 px-4 font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Support %{' '}
                  {sortBy === 'support' && (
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
            {sorted.slice(0, 50).map((itemset, idx) => (
              <tr
                key={idx}
                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {itemset.items.map((item, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-2 py-1 rounded-md bg-primary/20 text-primary text-xs font-medium"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="text-right py-3 px-4 text-muted-foreground">
                  {itemset.items.length}
                </td>
                <td className="text-right py-3 px-4 font-medium text-foreground">
                  {itemset.count}
                </td>
                <td className="text-right py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${itemset.support * 100}%` }}
                      />
                    </div>
                    <span className="font-semibold text-primary min-w-10 text-right">
                      {(itemset.support * 100).toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {itemsets.length > 50 && (
        <p className="text-xs text-muted-foreground">
          Showing first 50 of {itemsets.length} itemsets
        </p>
      )}
    </div>
  );
}
