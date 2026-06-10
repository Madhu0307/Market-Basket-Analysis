'use client';

import { FrequentItemset } from '@/lib/algorithms';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface TopItemsChartProps {
  itemsets: FrequentItemset[];
}

export default function TopItemsChart({ itemsets }: TopItemsChartProps) {
  // Get top 1-itemsets
  const top1Items = itemsets
    .filter((item) => item.items.length === 1)
    .sort((a, b) => b.support - a.support)
    .slice(0, 15)
    .map((item) => ({
      name: item.items[0],
      support: parseFloat((item.support * 100).toFixed(2)),
      count: item.count,
    }));

  return (
    <div className="p-6 bg-card border border-border rounded-lg space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-foreground">
          Top Items by Support
        </h3>
        <p className="text-sm text-muted-foreground">
          Most frequently purchased items
        </p>
      </div>

      {top1Items.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={top1Items}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--color-border))" />
            <XAxis
              dataKey="name"
              stroke="hsl(var(--color-muted-foreground))"
              style={{ fontSize: '12px' }}
              angle={-45}
              textAnchor="end"
              height={100}
            />
            <YAxis stroke="hsl(var(--color-muted-foreground))" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--color-card))',
                border: '1px solid hsl(var(--color-border))',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'hsl(var(--color-foreground))' }}
              formatter={(value: number) => [`${value.toFixed(2)}%`, 'Support']}
            />
            <Bar dataKey="support" fill="hsl(var(--color-primary))" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-muted-foreground">
          No data available
        </div>
      )}
    </div>
  );
}
