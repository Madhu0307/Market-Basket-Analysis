'use client';

import { AnalysisResult } from '@/lib/algorithms';
import {
  TrendingUp,
  AlertCircle,
  Target,
  BarChart3,
  Zap,
  CheckCircle,
} from 'lucide-react';

interface BusinessInsightsProps {
  result: AnalysisResult;
}

export default function BusinessInsights({ result }: BusinessInsightsProps) {
  // Generate insights
  const topRules = result.associationRules.slice(0, 5);
  const strongRules = result.associationRules.filter((r) => r.lift > 2);
  const confidenceRules = result.associationRules.filter(
    (r) => r.confidence > 0.5
  );
  const avgSupport =
    result.frequentItemSets.reduce((sum, item) => sum + item.support, 0) /
    result.frequentItemSets.length;
  const maxLift = Math.max(...result.associationRules.map((r) => r.lift), 0);

  const insights = [
    {
      title: 'Strong Associations Found',
      value: strongRules.length,
      description: `${strongRules.length} rules with lift > 2 (very strong correlation)`,
      icon: TrendingUp,
      color: 'text-green-500',
    },
    {
      title: 'High Confidence Rules',
      value: confidenceRules.length,
      description: `${confidenceRules.length} rules with >50% confidence`,
      icon: CheckCircle,
      color: 'text-blue-500',
    },
    {
      title: 'Highest Lift',
      value: maxLift.toFixed(2),
      description: 'Maximum lift value (degree of interest)',
      icon: Zap,
      color: 'text-yellow-500',
    },
    {
      title: 'Average Support',
      value: `${(avgSupport * 100).toFixed(2)}%`,
      description: 'Average frequency of itemsets',
      icon: BarChart3,
      color: 'text-purple-500',
    },
  ];

  const recommendations = [
    {
      title: 'Cross-Sell Opportunities',
      description:
        'Products from high-lift rules should be positioned together or recommended as add-ons at checkout.',
      rule:
        topRules[0]?.antecedent.join(', ') +
        ' → ' +
        topRules[0]?.consequent.join(', '),
      confidence: topRules[0]?.confidence,
      lift: topRules[0]?.lift,
    },
    {
      title: 'Bundle Creation',
      description:
        'Create product bundles from frequently co-purchased items to increase average order value.',
      rule:
        result.frequentItemSets
          .filter((item) => item.items.length === 2)
          .slice(0, 1)[0]?.items.join(' + '),
    },
    {
      title: 'Inventory Management',
      description:
        'Stock items with high support together to ensure availability when customers need them.',
      rule:
        result.frequentItemSets
          .filter((item) => item.items.length === 1)
          .sort((a, b) => b.support - a.support)
          .slice(0, 1)[0]?.items[0],
    },
    {
      title: 'Marketing Campaigns',
      description:
        'Design targeted campaigns promoting consequent items to customers who buy antecedent items.',
      target: `Target ${confidenceRules.length} high-confidence segments`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Key Metrics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className="p-4 bg-card border border-border rounded-lg space-y-3 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-1">
                    {insight.title}
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {insight.value}
                  </p>
                </div>
                <insight.icon className={`w-5 h-5 ${insight.color} flex-shrink-0`} />
              </div>
              <p className="text-xs text-muted-foreground">
                {insight.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Rules */}
      {topRules.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Top Association Rules
          </h3>
          <div className="space-y-3">
            {topRules.map((rule, idx) => (
              <div
                key={idx}
                className="p-4 bg-card border border-border rounded-lg"
              >
                <div className="flex items-start gap-3 mb-3">
                  <Target className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground mb-1">
                      Rule {idx + 1}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      {rule.antecedent.map((item, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded-md bg-primary/20 text-primary text-xs font-medium"
                        >
                          {item}
                        </span>
                      ))}
                      <span className="text-muted-foreground">→</span>
                      {rule.consequent.map((item, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded-md bg-accent/20 text-accent text-xs font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Lift</p>
                        <p className="text-lg font-bold text-primary">
                          {rule.lift.toFixed(2)}×
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Confidence</p>
                        <p className="text-lg font-bold text-primary">
                          {(rule.confidence * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Support</p>
                        <p className="text-lg font-bold text-primary">
                          {(rule.support * 100).toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Business Recommendations
        </h3>
        <div className="space-y-4">
          {recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-4 bg-card border border-border rounded-lg space-y-2"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">{rec.title}</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    {rec.description}
                  </p>
                  {rec.rule && (
                    <div className="p-2 bg-muted/30 rounded text-xs text-foreground font-mono">
                      {rec.rule}
                      {rec.confidence && (
                        <span className="ml-2 text-muted-foreground">
                          ({(rec.confidence * 100).toFixed(0)}% confidence,{' '}
                          {rec.lift?.toFixed(2)}× lift)
                        </span>
                      )}
                    </div>
                  )}
                  {rec.target && (
                    <div className="p-2 bg-muted/30 rounded text-xs text-foreground">
                      {rec.target}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Quality Info */}
      <div className="p-4 bg-muted/20 border border-border rounded-lg">
        <h4 className="text-sm font-semibold text-foreground mb-2">
          Analysis Summary
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Total Transactions
            </p>
            <p className="font-semibold text-foreground">
              {result.totalTransactions.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Frequent Itemsets
            </p>
            <p className="font-semibold text-foreground">
              {result.frequentItemSets.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Association Rules
            </p>
            <p className="font-semibold text-foreground">
              {result.associationRules.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Execution Time
            </p>
            <p className="font-semibold text-foreground">
              {result.executionTime.toFixed(2)}ms
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
