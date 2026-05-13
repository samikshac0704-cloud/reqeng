import { useState, useCallback } from 'react';
import { ClassificationResult, UserCategory } from '../types.ts';
import { classifyRequirements } from '../services/geminiService.ts';

export function useClassification(apiKey: string, categories: UserCategory[]) {
  const [results, setResults] = useState<ClassificationResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (requirements: string[]) => {
    if (!apiKey) {
      setError('Please set your Gemini API Key in the settings first.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await classifyRequirements(requirements, apiKey, categories);
      setResults(response.results);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred during analysis.';
      setError(message);
      console.error('Classification error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [apiKey]);

  return {
    results,
    isAnalyzing,
    error,
    analyze,
    setResults
  };
}
