'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Transaction, apriori, fpGrowth, AnalysisResult } from '@/lib/algorithms';
import { Play, Settings } from 'lucide-react';
import { useAnalysisStore } from '@/lib/store';

interface AnalysisControlsProps {
  transactions: Transaction[];
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function AnalysisControls({
  transactions,
  isLoading,
  setIsLoading,
}: AnalysisControlsProps) {
  const [minSupport, setMinSupport] = useState(0.02);
  const [minConfidence, setMinConfidence] = useState(0.1);
  const [algorithm, setAlgorithm] = useState<'apriori' | 'fpgrowth'>('apriori');
  const setResult = useAnalysisStore((state) => state.setResult);
  const setAlgorithmUsed = useAnalysisStore((state) => state.setAlgorithmUsed);

  const handleAnalyze = async () => {
    if (!transactions || transactions.length === 0) return;

    setIsLoading(true);
    try {
      // Simulate async computation
      await new Promise((resolve) => setTimeout(resolve, 100));

      let result: AnalysisResult;

      if (algorithm === 'apriori') {
        result = apriori(transactions, minSupport, minConfidence);
      } else {
        result = fpGrowth(transactions, minSupport, minConfidence);
      }

      setResult(result);
      setAlgorithmUsed(algorithm);
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-card border border-border rounded-lg space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          Analysis Parameters
        </h2>
      </div>

      {/* Algorithm Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          Algorithm
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setAlgorithm('apriori')}
            className={`p-3 rounded-lg border transition-all text-sm font-medium ${
              algorithm === 'apriori'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/50'
            }`}
          >
            Apriori
          </button>
          <button
            onClick={() => setAlgorithm('fpgrowth')}
            className={`p-3 rounded-lg border transition-all text-sm font-medium ${
              algorithm === 'fpgrowth'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/50'
            }`}
          >
            FP-Growth
          </button>
        </div>
      </div>

      {/* Minimum Support */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-foreground">
            Minimum Support
          </label>
          <span className="text-sm font-semibold text-primary">
            {(minSupport * 100).toFixed(1)}%
          </span>
        </div>
        <input
          type="range"
          min="0.01"
          max="0.2"
          step="0.01"
          value={minSupport}
          onChange={(e) => setMinSupport(parseFloat(e.target.value))}
          disabled={isLoading}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary disabled:opacity-50"
        />
        <p className="text-xs text-muted-foreground">
          Items must appear in at least {(minSupport * 100).toFixed(1)}% of
          transactions
        </p>
      </div>

      {/* Minimum Confidence */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-foreground">
            Minimum Confidence
          </label>
          <span className="text-sm font-semibold text-primary">
            {(minConfidence * 100).toFixed(1)}%
          </span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.05"
          value={minConfidence}
          onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
          disabled={isLoading}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary disabled:opacity-50"
        />
        <p className="text-xs text-muted-foreground">
          Rules must be correct {(minConfidence * 100).toFixed(1)}% of the time
        </p>
      </div>

      {/* Run Analysis Button */}
      <Button
        onClick={handleAnalyze}
        disabled={isLoading || transactions.length === 0}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-10 gap-2"
      >
        <Play className="w-4 h-4" />
        {isLoading ? 'Analyzing...' : 'Run Analysis'}
      </Button>

      {/* Stats */}
      <div className="pt-4 border-t border-border grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Total Transactions</p>
          <p className="text-xl font-bold text-foreground">
            {transactions.length.toLocaleString()}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Unique Items</p>
          <p className="text-xl font-bold text-foreground">
            {new Set(transactions.flatMap((t) => t.items)).size}
          </p>
        </div>
      </div>
    </div>
  );
}
