'use client';

import { useState } from 'react';
import { useAnalysisStore } from '@/lib/store';
import FrequentItemsetsTable from './visualizations/frequent-itemsets-table';
import AssociationRulesTable from './visualizations/association-rules-table';
import TopItemsChart from './visualizations/top-items-chart';
import NetworkGraph from './visualizations/network-graph';
import HeatmapVisualization from './visualizations/heatmap';
import BusinessInsights from './visualizations/business-insights';
import { BarChart3, Network, Zap, TrendingUp } from 'lucide-react';

export default function Results() {
  const result = useAnalysisStore((state) => state.result);
  const [activeTab, setActiveTab] = useState<
    'insights' | 'rules' | 'itemsets' | 'charts' | 'network'
  >('insights');

  if (!result) {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-lg">
        <p className="text-muted-foreground">
          Run analysis to see results and visualizations
        </p>
      </div>
    );
  }

  const tabs = [
    {
      id: 'insights' as const,
      label: 'Business Insights',
      icon: Zap,
      count: 5,
    },
    {
      id: 'rules' as const,
      label: 'Association Rules',
      icon: TrendingUp,
      count: result.associationRules.length,
    },
    {
      id: 'itemsets' as const,
      label: 'Frequent Itemsets',
      icon: BarChart3,
      count: result.frequentItemSets.length,
    },
    {
      id: 'charts' as const,
      label: 'Charts',
      icon: BarChart3,
      count: 2,
    },
    {
      id: 'network' as const,
      label: 'Network',
      icon: Network,
      count: 1,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Transactions"
          value={result.totalTransactions.toLocaleString()}
        />
        <StatCard
          label="1-Itemsets"
          value={result.frequent1ItemSets.length}
        />
        <StatCard
          label="Frequent Sets"
          value={result.frequentItemSets.length}
        />
        <StatCard
          label="Association Rules"
          value={result.associationRules.length}
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-4 h-4 inline mr-2" />
              {tab.label}
              <span className="ml-2 text-xs bg-muted/50 px-2 py-1 rounded">
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div>
        {activeTab === 'insights' && <BusinessInsights result={result} />}
        {activeTab === 'rules' && (
          <AssociationRulesTable rules={result.associationRules} />
        )}
        {activeTab === 'itemsets' && (
          <FrequentItemsetsTable itemsets={result.frequentItemSets} />
        )}
        {activeTab === 'charts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopItemsChart itemsets={result.frequentItemSets} />
            <HeatmapVisualization
              rules={result.associationRules}
              itemsets={result.frequentItemSets}
            />
          </div>
        )}
        {activeTab === 'network' && (
          <NetworkGraph rules={result.associationRules} />
        )}
      </div>

      {/* Footer Info */}
      <div className="p-4 bg-muted/20 border border-border rounded-lg text-xs text-muted-foreground">
        <p>
          Analysis completed in {result.executionTime.toFixed(2)}ms using{' '}
          <span className="font-semibold text-foreground">
            {result.frequentItemSets.length}
          </span>{' '}
          frequent itemsets and{' '}
          <span className="font-semibold text-foreground">
            {result.associationRules.length}
          </span>{' '}
          association rules.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 bg-card border border-border rounded-lg">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}
