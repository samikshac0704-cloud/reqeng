import React, { useState, useRef } from 'react';
import { Loader2, AlertCircle, ArrowRight, FileText, Upload, Wand2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { extractRequirementsFromText } from '../services/geminiService';

const EXAMPLES = [
  "[SYS-001]: The vehicle shall maintain steering control during loss of power steering assist.",
  "[SW-042]: Matrix multiplication for radar point clouds shall be optimized for SIMD instructions.",
  "[FUNC-12]: The infotainment system shall display a rearview camera feed when in reverse gear.",
  "[NF-33]: The ECU shall boot to a fully operational state within 1500ms from ignition trigger.",
  "[SYS-009]: Thermal management shall keep battery cells between 25C and 45C during DC fast charging.",
  "[SW-101]: CAN bus communication shall be encrypted using AES-128-GCM for mission-critical nodes.",
  "[NF-05]: The exterior housing shall be IP69K rated for high-pressure wash resistance."
].join('\n');

const NATURAL_EXAMPLES = "The steering must work even if power fails. Radar point clouds need fast matrix math with SIMD. Show the camera when reversing. ECU should boot in less than 1.5 seconds. Keep batteries between 25 and 45 degrees when charging fast. CAN bus needs AES encryption. Housing must be waterproof.";

interface RequirementInputProps {
  onAnalyze: (reqs: string[]) => Promise<void>;
  isAnalyzing: boolean;
  error: string | null;
  apiKey: string;
}

export default function RequirementInput({ onAnalyze, isAnalyzing, error, apiKey }: RequirementInputProps) {
  const [text, setText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const realFileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = () => {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    if (lines.length > 0) {
      onAnalyze(lines);
    }
  };

  const loadExamples = () => {
    setText(EXAMPLES);
  };

  const loadNaturalExamples = () => {
    setText(NATURAL_EXAMPLES);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setText(content);
    };
    reader.readAsText(file);
    // Reset file input so same file can be uploaded again if needed
    e.target.value = '';
  };

  const handleMagicExtract = async () => {
    if (!text.trim() || !apiKey) {
      if (!apiKey) alert("Please configure Gemini API Key in settings first.");
      return;
    }
    setIsExtracting(true);
    try {
      const extracted = await extractRequirementsFromText(text, apiKey);
      setText(extracted.join('\n'));
    } catch (err) {
      console.error(err);
      alert("Extraction failed. Check if your API key is correct and you have internet access.");
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="w-80 flex flex-col gap-4">
      <div className="flex-1 flex flex-col brutalist-card p-3 min-h-[300px]">
        <label className="header-serif mb-2 flex justify-between items-center text-[10px] tracking-widest uppercase opacity-60">
          Source Material
          {(isAnalyzing || isExtracting) && <Loader2 className="w-3 h-3 animate-spin text-[#141414]" />}
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste requirements (one per line) or unstructured text to extract from..."
          className="flex-1 bg-transparent resize-none font-mono text-[11px] focus:outline-none leading-relaxed placeholder:text-[#141414]/20"
        />
        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-2 p-2 bg-red-100 border border-red-500 text-red-700 text-[10px] font-bold uppercase leading-tight"
          >
            <div className="flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              ERROR DETECTED
            </div>
            <p className="mt-0.5 font-mono">{error}</p>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={loadExamples}
          disabled={isAnalyzing || isExtracting}
          title="Load structured buffer examples"
          className="flex items-center justify-center gap-2 border border-[#141414] py-2 text-[9px] font-bold uppercase hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors disabled:opacity-30"
        >
          <FileText className="w-3 h-3" />
          Structured
        </button>

        <button
          onClick={loadNaturalExamples}
          disabled={isAnalyzing || isExtracting}
          title="Load unstructured text examples"
          className="flex items-center justify-center gap-2 border border-[#141414] py-2 text-[9px] font-bold uppercase hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors disabled:opacity-30"
        >
          <Sparkles className="w-3 h-3" />
          Natural
        </button>

        <button
          onClick={() => realFileInputRef.current?.click()}
          disabled={isAnalyzing || isExtracting}
          className="flex items-center justify-center gap-2 border border-[#141414] py-2 text-[9px] font-bold uppercase hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors disabled:opacity-30"
        >
          <Upload className="w-3 h-3" />
          Import File
        </button>
        <input 
          type="file" 
          ref={realFileInputRef} 
          onChange={handleFileUpload} 
          className="hidden" 
          accept=".txt,.csv"
        />

        <button
          onClick={handleMagicExtract}
          disabled={isAnalyzing || isExtracting || !text.trim()}
          title="Use AI to extract atomic requirements from unstructured text"
          className="flex items-center justify-center gap-2 border border-orange-500 text-orange-600 py-2 text-[9px] font-bold uppercase hover:bg-orange-500 hover:text-white transition-colors disabled:opacity-30"
        >
          {isExtracting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3 text-orange-400 group-hover:text-white" />}
          AI Extract
        </button>

        <div className="col-span-2 mt-2">
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || isExtracting || text.trim().length === 0}
            className="brutalist-button w-full py-4 flex items-center justify-center gap-3 disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed group"
          >
            {isAnalyzing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Run Analysis</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
