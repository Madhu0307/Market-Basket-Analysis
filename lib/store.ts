import { create } from 'zustand';
import { AnalysisResult } from './algorithms';

interface AnalysisStore {
  result: AnalysisResult | null;
  algorithmUsed: 'apriori' | 'fpgrowth' | null;
  setResult: (result: AnalysisResult) => void;
  setAlgorithmUsed: (algorithm: 'apriori' | 'fpgrowth') => void;
  clearResult: () => void;
}

export const useAnalysisStore = create<AnalysisStore>((set) => ({
  result: null,
  algorithmUsed: null,
  setResult: (result: AnalysisResult) =>
    set({
      result,
    }),
  setAlgorithmUsed: (algorithm: 'apriori' | 'fpgrowth') =>
    set({ algorithmUsed: algorithm }),
  clearResult: () =>
    set({
      result: null,
      algorithmUsed: null,
    }),
}));
