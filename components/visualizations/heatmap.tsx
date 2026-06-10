'use client';

import { AssociationRule, FrequentItemset } from '@/lib/algorithms';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface HeatmapVisualizationProps {
  rules: AssociationRule[];
  itemsets: FrequentItemset[];
}

export default function HeatmapVisualization({
  rules,
  itemsets,
}: HeatmapVisualizationProps) {
  const data = rules.slice(0, 50).map((rule) => ({
    confidence: rule.confidence * 100,
    lift: rule.lift,
    support: rule.support * 100,
    rule: `${rule.antecedent.join(',')} → ${rule.consequent.join(',')}`,
  }));

  return (
    <div className="p-6 bg-card border border-border rounded-lg space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-foreground">
          Confidence vs Lift
        </h3>
        <p className="text-sm text-muted-foreground">
          Relationship between rule strength and interest
        </p>
      </div>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--color-border))" />
            <XAxis
              dataKey="confidence"
              name="Confidence %"
              stroke="hsl(var(--color-muted-foreground))"
              type="number"
              domain={[0, 100]}
            />
            <YAxis
              dataKey="lift"
              name="Lift"
              stroke="hsl(var(--color-muted-foreground))"
              type="number"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--color-card))',
                border: '1px solid hsl(var(--color-border))',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'hsl(var(--color-foreground))' }}
              cursor={{ strokeDasharray: '3 3' }}
              formatter={(value: any) => {
                if (typeof value === 'number') {
                  return value.toFixed(2);
                }
                return value;
              }}
            />
            <Scatter
              dataKey="support"
              data={data}
              fill="hsl(var(--color-primary))"
              name="Support %"
            />
          </ScatterChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-muted-foreground">
          No data available
        </div>
      )}

      <div className="p-4 bg-muted/20 border border-border rounded-lg text-xs text-muted-foreground space-y-2">
        <p>
          <span className="font-semibold text-foreground">Confidence (X-axis):</span> How often
          the rule is correct when the condition is met.
        </p>
        <p>
          <span className="font-semibold text-foreground">Lift (Y-axis):</span> How much more likely
          the consequent is when the antecedent occurs. Lift &gt; 1 indicates positive
          correlation.
        </p>
        <p>
          <span className="font-semibold text-foreground">Bubble Size:</span> Proportional to support
          (how frequently the items appear together).
        </p>
      </div>
    </div>
  );
}
