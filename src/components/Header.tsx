import { Shield, Key, Settings as SettingsIcon, Plus, X, Tag } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserCategory } from '../types.ts';

interface HeaderProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  categories: UserCategory[];
  setCategories: (cats: UserCategory[]) => void;
}

export default function Header({ apiKey, setApiKey, categories, setCategories }: HeaderProps) {
  const [showSettings, setShowSettings] = useState(false);

  const addCategory = () => {
    const newCat: UserCategory = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Category',
      keywords: []
    };
    setCategories([...categories, newCat]);
  };

  const removeCategory = (id: string) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  const updateCategory = (id: string, updates: Partial<UserCategory>) => {
    setCategories(categories.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  return (
    <header className="border-b-2 border-[#141414] pb-2 flex justify-between items-end mb-6 relative">
      <div className="flex flex-col">
        <span className="header-serif">Tool v4.2.0</span>
        <h1 className="text-2xl font-bold tracking-tighter uppercase flex items-center gap-2">
          Requirement Classifier
          <span className="font-mono text-[10px] bg-[#141414] text-[#E4E3E0] px-1.5 py-0.5 mt-1">GEMINI-PRO-ENGINE</span>
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-4 bg-white/50 p-2 border border-[#141414]">
          <div className="flex flex-col">
            <label className="header-serif !opacity-100 flex items-center gap-1 leading-none mb-1">
              <Key className="w-2.5 h-2.5" />
              API Key Configuration
            </label>
            <input
              type="password"
              placeholder="••••••••••••••••"
              value={apiKey}
              onFocus={(e) => e.target.type = 'text'}
              onBlur={(e) => e.target.type = 'password'}
              onChange={(e) => setApiKey(e.target.value)}
              className="bg-transparent border-b border-[#141414] text-xs font-mono py-0.5 w-64 focus:outline-none placeholder:text-[#141414]/30"
            />
          </div>
          <div className={`w-3 h-3 rounded-full transition-colors ${apiKey ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-400'}`}></div>
        </div>

        <button 
          onClick={() => setShowSettings(!showSettings)}
          className={`p-2 border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors ${showSettings ? 'bg-[#141414] text-[#E4E3E0]' : 'bg-white/50'}`}
        >
          <SettingsIcon className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full right-0 mt-2 w-96 brutalist-card z-50 p-4 max-h-[80vh] overflow-auto"
          >
            <div className="flex justify-between items-center mb-4 border-b border-[#141414] pb-2">
              <span className="header-serif !opacity-100 font-bold">Category Configuration</span>
              <button onClick={() => setShowSettings(false)}><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-4">
              {categories.map((cat) => (
                <div key={cat.id} className="p-3 border border-[#141414] bg-[#f5f5f3]/50 relative group">
                  <button 
                    onClick={() => removeCategory(cat.id)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <label className="header-serif font-bold !opacity-100 text-[10px]">Category Name</label>
                      <input 
                        type="text"
                        value={cat.name}
                        onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                        className="bg-transparent border-b border-[#141414] text-xs font-bold focus:outline-none py-1"
                      />
                    </div>
                    
                    <div className="flex flex-col">
                      <label className="header-serif font-bold !opacity-100 text-[10px] flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5" />
                        Keywords (Comma separated)
                      </label>
                      <input 
                        type="text"
                        value={cat.keywords.join(', ')}
                        onChange={(e) => updateCategory(cat.id, { keywords: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                        placeholder="e.g. engine, brake, speed"
                        className="bg-transparent border-b border-[#141414] text-xs font-mono focus:outline-none py-1 placeholder:opacity-30"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button 
                onClick={addCategory}
                className="w-full border border-dashed border-[#141414] py-2 flex items-center justify-center gap-2 text-xs font-bold uppercase hover:bg-[#141414]/5 transition-colors"
              >
                <Plus className="w-3 h-3" />
                Add Category
              </button>
            </div>
            
            <div className="mt-6 pt-4 border-t border-[#141414]">
              <p className="text-[9px] font-mono opacity-50 uppercase leading-tight italic">
                AI uses these categories to classify requirements. Keywords help guide classification priority.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
