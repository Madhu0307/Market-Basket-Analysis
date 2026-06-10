'use client';

import { useState } from 'react';
import DataUpload from '@/components/data-upload';
import AnalysisControls from '@/components/analysis-controls';
import Results from '@/components/results';
import { Transaction } from '@/lib/algorithms';

export default function Page() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">
            Market Basket Analysis
          </h1>
          <p className="text-muted-foreground">
            Discover product associations and improve cross-selling strategies
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-destructive/20 border border-destructive rounded-lg text-destructive">
            {error}
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-6">
          {/* Left Column - Data Upload */}
          <div className="lg:col-span-1">
            <DataUpload
              onDataLoad={(data) => {
                setTransactions(data);
                setError(null);
              }}
              onError={(err) => setError(err)}
              transactionCount={transactions.length}
            />
          </div>

          {/* Results */}
          {transactions.length > 0 && (
            <div className="lg:col-span-1">
              <AnalysisControls
                transactions={transactions}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />
            </div>
          )}
        </div>

        {/* Full Width Results */}
        {transactions.length > 0 && (
          <div className="mt-8">
            <Results />
          </div>
        )}
      </div>
    </main>
  );
}
