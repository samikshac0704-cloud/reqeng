import { Download, ChevronUp, ChevronDown, AlertTriangle } from 'lucide-react';
import { useState, useMemo } from 'react';
import { ClassificationResult } from '../types.ts';
import { motion } from 'motion/react';

interface ResultsTableProps {
  results: ClassificationResult[];
}

type SortKey = 'requirement' | 'primaryCategory' | 'secondaryCategory' | 'confidence';

export default function ResultsTable({ results }: ResultsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('confidence');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const getCategoryColor = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('system')) return 'bg-emerald-100 text-emerald-950 border-emerald-300';
    if (cat.includes('software')) return 'bg-sky-100 text-sky-950 border-sky-300';
    if (cat.includes('non-functional')) return 'bg-amber-100 text-amber-950 border-amber-300';
    if (cat.includes('functional')) return 'bg-indigo-100 text-indigo-950 border-indigo-300';
    if (cat.includes('iso 26262')) return 'bg-red-100 text-red-950 border-red-300';
    if (cat.includes('aspice')) return 'bg-slate-100 text-slate-950 border-slate-300';
    return 'bg-zinc-100 text-zinc-950 border-zinc-300';
  };

  const sortedResults = useMemo(() => {
    const sorted = [...results].sort((a, b) => {
      let valA = a[sortKey] || '';
      let valB = b[sortKey] || '';

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      }
      
      return sortOrder === 'asc' 
        ? (valA as number) - (valB as number) 
        : (valB as number) - (valA as number);
    });
    return sorted;
  }, [results, sortKey, sortOrder]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const exportToCSV = () => {
    const headers = ['Requirement', 'Primary Category', 'Secondary Category', 'Confidence', 'Is Unclear', 'Clarity Issue', 'Suggestion'];
    const rows = sortedResults.map(res => [
      `"${res.requirement.replace(/"/g, '""')}"`,
      res.primaryCategory,
      res.secondaryCategory || 'N/A',
      res.confidence.toFixed(2),
      res.isUnclear ? 'Yes' : 'No',
      `"${(res.clarityIssue || '').replace(/"/g, '""')}"`,
      `"${(res.suggestion || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `automotive_req_classification_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const avgConfidence = results.length > 0 
    ? (results.reduce((acc, curr) => acc + curr.confidence, 0) / results.length) * 100 
    : 0;

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  };

  return (
    <div className="flex-1 flex flex-col brutalist-card overflow-hidden">
      {/* Table Header */}
      <div className="grid grid-cols-[1fr_130px_130px_80px] bg-[#141414] text-[#E4E3E0] py-2 px-3 border-b border-[#141414]">
        <button 
          onClick={() => handleSort('requirement')}
          className="header-serif !opacity-100 uppercase text-[10px] text-left flex items-center gap-1 hover:text-orange-400 transition-colors"
        >
          Requirement Description <SortIcon column="requirement" />
        </button>
        <button 
          onClick={() => handleSort('primaryCategory')}
          className="header-serif !opacity-100 uppercase text-[10px] text-left flex items-center gap-1 hover:text-orange-400 transition-colors"
        >
          Primary Cat. <SortIcon column="primaryCategory" />
        </button>
        <button 
          onClick={() => handleSort('secondaryCategory')}
          className="header-serif !opacity-100 uppercase text-[10px] text-left flex items-center gap-1 hover:text-orange-400 transition-colors"
        >
          Secondary Cat. <SortIcon column="secondaryCategory" />
        </button>
        <button 
          onClick={() => handleSort('confidence')}
          className="header-serif !opacity-100 uppercase text-[10px] text-left flex items-center gap-1 hover:text-orange-400 transition-colors"
        >
          Conf. <SortIcon column="confidence" />
        </button>
      </div>

      {/* Table Body */}
      <div className="flex-1 overflow-auto divide-y divide-[#141414]">
        {sortedResults.length > 0 ? (
          sortedResults.map((result, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.02 }}
              className={`flex flex-col border-b border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] cursor-default transition-all group border-l-4 ${result.isUnclear ? 'border-l-red-500' : 'border-l-transparent hover:border-l-orange-500'}`}
            >
              <div className="grid grid-cols-[1fr_130px_130px_80px] px-3 py-3">
                <div className="text-xs font-medium pr-4 break-words leading-relaxed">
                  {result.requirement}
                  {result.isUnclear && (
                    <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 text-[10px] text-red-600 group-hover:text-red-200">
                      <div className="font-bold flex items-center gap-1 uppercase mb-1">
                        <AlertTriangle className="w-3 h-3" />
                        Clarity Warning: {result.clarityIssue}
                      </div>
                      <div className="italic opacity-80">
                        Suggestion: {result.suggestion}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center">
                  <span className={`px-2 py-0.5 border rounded-sm text-[9px] font-bold uppercase tracking-tight group-hover:bg-[#E4E3E0] group-hover:text-[#141414] group-hover:border-[#E4E3E0] transition-colors ${getCategoryColor(result.primaryCategory)}`}>
                    {result.primaryCategory}
                  </span>
                </div>
                <div className="flex items-center">
                  {result.secondaryCategory ? (
                    <span className={`px-2 py-0.5 border rounded-sm text-[9px] font-bold uppercase tracking-tight opacity-70 group-hover:opacity-100 group-hover:bg-[#E4E3E0]/70 group-hover:text-[#141414] group-hover:border-[#E4E3E0] transition-colors ${getCategoryColor(result.secondaryCategory)}`}>
                      {result.secondaryCategory}
                    </span>
                  ) : (
                    <span className="data-mono opacity-20 text-[9px]">— NONE —</span>
                  )}
                </div>
                <div className={`data-mono font-bold self-center text-right pr-2 ${(result.confidence > 0.8 ? "text-green-600" : "text-yellow-600")} group-hover:text-inherit`}>
                  {(result.confidence * 100).toFixed(0)}%
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full bg-[#f5f5f3] p-12 text-center">
             <div className="w-12 h-12 border-2 border-dashed border-[#141414]/20 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-[#141414]/20" />
             </div>
             <span className="header-serif !opacity-60 text-xs font-bold uppercase tracking-widest max-w-[240px]">
                No requirements classified. Paste text in the buffer and initiate analysis.
             </span>
             <p className="mt-4 text-[10px] font-mono opacity-40 uppercase max-w-[300px]">
                Note: Ensure your Gemini API Key is valid and configured in the top-right settings panel.
             </p>
          </div>
        )}
      </div>

      {/* Table Footer */}
      <div className="bg-[#F5F5F3] border-t border-[#141414] p-3 flex justify-between items-center shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="flex gap-6 items-center">
          <div className="flex flex-col">
             <span className="header-serif text-[8px] !opacity-40 leading-none mb-1">TOTAL COUNT</span>
             <span className="data-mono font-bold text-sm text-[#141414]">{results.length.toString().padStart(2, '0')}</span>
          </div>
          {results.length > 0 && (
            <div className="flex flex-col">
              <span className="header-serif text-[8px] !opacity-40 leading-none mb-1">AVG CONFIDENCE</span>
              <span className={`data-mono font-bold text-sm ${avgConfidence > 85 ? 'text-green-700' : 'text-yellow-700'}`}>
                {avgConfidence.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
        <button 
          onClick={exportToCSV}
          disabled={results.length === 0}
          className="flex items-center gap-2 border-2 border-[#141414] px-6 py-2 text-[10px] font-bold uppercase hover:bg-[#141414] hover:text-white transition-all disabled:opacity-20 disabled:grayscale pointer-events-auto"
        >
          <Download className="w-3.5 h-3.5 stroke-[3]" />
          Generate Export Registry
        </button>
      </div>
    </div>
  );
}
