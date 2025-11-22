import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Sparkles } from 'lucide-react';
import { POPULAR_FUNDS } from '../constants';

interface FundSelectorProps {
  value: string;
  onChange: (val: string) => void;
}

export const FundSelector: React.FC<FundSelectorProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const filteredFunds = POPULAR_FUNDS.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative w-full z-50" ref={wrapperRef}>
      <div 
        onClick={() => {
            setIsOpen(true);
            inputRef.current?.focus();
        }}
        className={`
          group flex items-center px-4 py-4 rounded-3xl cursor-text transition-all duration-500 ease-out
          ${isOpen ? 'bg-white shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] scale-[1.02]' : 'bg-white/40 hover:bg-white/60 border border-white/50'}
        `}
      >
        <div className={`
          p-2 rounded-full mr-3 transition-all duration-500
          ${value ? 'bg-blue-500 text-white shadow-[0_4px_12px_rgba(0,122,255,0.3)]' : 'bg-black/5 text-black/40'}
        `}>
          {value ? <Sparkles size={16} strokeWidth={2.5} /> : <Search size={16} strokeWidth={3} />}
        </div>
        
        <div className="flex-grow flex flex-col justify-center">
            <label className={`
              text-[10px] font-bold text-black/40 tracking-widest uppercase mb-0.5 transition-all duration-300
              ${value || searchTerm ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 h-0 overflow-hidden'}
            `}>
                投资标的
            </label>
            <input 
              ref={inputRef}
              type="text" 
              className="w-full bg-transparent outline-none text-[17px] font-medium text-[#1D1D1F] placeholder-black/30"
              placeholder="搜索基金 (例如: 标普500)"
              value={isOpen ? searchTerm : value}
              onChange={(e) => {
                  setSearchTerm(e.target.value);
                  if (!isOpen) setIsOpen(true);
              }}
            />
        </div>

        {(value || searchTerm) && (
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    setSearchTerm('');
                    onChange('');
                    inputRef.current?.focus();
                }}
                className="bg-black/5 rounded-full p-1 hover:bg-black/10 transition-colors"
            >
                <X size={14} className="text-black/60" strokeWidth={3} />
            </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-4 bg-white/80 backdrop-blur-3xl rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] border border-white/60 overflow-hidden origin-top animate-in fade-in slide-in-from-top-4 duration-300 ring-1 ring-black/5">
          <div className="max-h-80 overflow-y-auto overscroll-contain">
             {filteredFunds.length > 0 ? (
                <div className="py-2">
                  {filteredFunds.map((fund, idx) => (
                    <button
                      key={fund.code}
                      className="w-full text-left px-5 py-4 hover:bg-blue-50/50 active:bg-blue-50 transition-colors flex justify-between items-center group"
                      style={{ animationDelay: `${idx * 30}ms` }}
                      onClick={() => {
                        onChange(fund.name);
                        setSearchTerm('');
                        setIsOpen(false);
                      }}
                    >
                      <span className="font-medium text-[#1D1D1F] text-[16px] group-hover:text-[#007AFF] transition-colors">{fund.name}</span>
                      <span className="text-[10px] font-bold text-black/30 bg-black/5 px-2 py-1 rounded-md">{fund.code}</span>
                    </button>
                  ))}
                </div>
             ) : (
               <div className="p-8 text-center">
                 <p className="text-[15px] text-black/40">未找到结果</p>
                 <button 
                    className="mt-2 text-[#007AFF] text-[15px] font-medium"
                    onClick={() => {
                        onChange(searchTerm);
                        setIsOpen(false);
                    }}
                 >
                    使用 "{searchTerm}" 
                 </button>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};