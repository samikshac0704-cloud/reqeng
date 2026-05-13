/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Header from './components/Header.tsx';
import RequirementInput from './components/RequirementInput.tsx';
import ResultsTable from './components/ResultsTable.tsx';
import { useClassification } from './hooks/useClassification.ts';
import { UserCategory } from './types.ts';

const DEFAULT_CATEGORIES: UserCategory[] = [
  { id: '1', name: 'System Level', keywords: ['system', 'vehicle', 'architecture'] },
  { id: '2', name: 'Software Level', keywords: ['software', 'firmware', 'application', 'code'] },
  { id: '3', name: 'Functional', keywords: ['logic', 'behavior', 'response', 'feature'] },
  { id: '4', name: 'Non-Functional', keywords: ['latency', 'performance', 'safety', 'security', 'mass'] },
  { id: '5', name: 'ISO 26262', keywords: ['asil', 'safety', 'functional safety', 'safety goal', 'sg'] },
  { id: '6', name: 'ASPICE', keywords: ['process', 'sys.1', 'swc.1', 'sys.3', 'software component'] },
];

export default function App() {
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('gemini_api_key') || '';
  });

  const [categories, setCategories] = useState<UserCategory[]>(() => {
    const saved = localStorage.getItem('app_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem('app_categories', JSON.stringify(categories));
  }, [categories]);

  const { results, isAnalyzing, error, analyze } = useClassification(apiKey, categories);

  return (
    <div className="h-screen w-screen bg-[#E4E3E0] text-[#141414] font-sans flex flex-col p-4 box-border md:border-[8px] border-[#141414] overflow-hidden">
      <Header 
        apiKey={apiKey} 
        setApiKey={setApiKey} 
        categories={categories}
        setCategories={setCategories}
      />
      
      <main className="flex-1 flex gap-4 overflow-hidden">
        <RequirementInput 
          onAnalyze={analyze} 
          isAnalyzing={isAnalyzing} 
          error={error}
          apiKey={apiKey}
        />
        
        <ResultsTable results={results} />
      </main>

      <footer className="mt-4 flex justify-between items-center text-[10px] font-mono shrink-0 pt-4 border-t border-[#141414]/10">
        <div className="flex gap-4 items-center">
          <p className="opacity-40 uppercase tracking-widest">AUTO-REG // TRACEABILITY: ENABLED</p>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-700 font-bold uppercase">System Active</span>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <p className="opacity-40 text-right">PROPERTY OF AUTOMOTIVE SYSTEMS CORP. © 2026</p>
          {!apiKey && <span className="bg-red-500 text-white px-2 py-0.5 font-bold animate-bounce">API KEY MISSING</span>}
        </div>
      </footer>
    </div>
  );
}

