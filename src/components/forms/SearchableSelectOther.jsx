import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function SearchableSelectOther({
  id,
  value = '',
  options = [],
  placeholder = 'Pilih atau cari...',
  searchPlaceholder = 'Cari...',
  otherPlaceholder = 'Ketik nama lainnya...',
  error = false,
  onChange,
}) {
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const customInputRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualOtherMode, setManualOtherMode] = useState(false);

  const sortedOptions = useMemo(
    () => [...options].sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' })),
    [options]
  );

  const isPreset = sortedOptions.includes(value);
  const isCustomActive = manualOtherMode || (Boolean(value) && !isPreset);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sortedOptions;
    return sortedOptions.filter((opt) => opt.toLowerCase().includes(q));
  }, [sortedOptions, searchQuery]);

  const exactMatchExists = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return sortedOptions.some((opt) => opt.toLowerCase() === q);
  }, [sortedOptions, searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  const handleSelectOption = (option) => {
    setManualOtherMode(false);
    onChange(option);
    setIsOpen(false);
  };

  const handleUseSearchedAsOther = () => {
    const customName = searchQuery.trim();
    if (!customName) return;
    setManualOtherMode(true);
    onChange(customName);
    setIsOpen(false);
  };

  const handleOpenManualOther = () => {
    setManualOtherMode(true);
    if (isPreset) {
      onChange('');
    }
    setIsOpen(false);
    setTimeout(() => customInputRef.current?.focus(), 60);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setManualOtherMode(false);
    onChange('');
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm bg-white border rounded-xl transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
              : isOpen
                ? 'border-navy-700 ring-2 ring-navy-600/25'
                : 'border-slate-300 hover:border-slate-400 focus:ring-navy-600/25 focus:border-navy-700'
          }`}
        >
          <span className={`truncate ${value ? 'text-slate-900 font-medium' : 'text-slate-400'}`}>
            {value || (manualOtherMode ? 'Lainnya (ketik nama di bawah)' : placeholder)}
          </span>

          <span className="flex items-center gap-1.5 shrink-0">
            {(value || manualOtherMode) && (
              <span
                role="button"
                tabIndex={0}
                title="Hapus pilihan"
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleClear(e);
                }}
                className="p-0.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </span>
            )}
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                isOpen ? 'rotate-180 text-navy-700' : ''
              }`}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.99 }}
            transition={{ duration: 0.15 }}
            className="absolute z-40 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-700"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-slate-400 hover:text-slate-600 absolute right-2 top-1/2 -translate-y-1/2 rounded-md"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const selected = value === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSelectOption(option)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm rounded-xl transition-colors ${
                        selected
                          ? 'bg-navy-50 text-navy-900 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      {selected && <Check className="w-4 h-4 text-navy-700 shrink-0" />}
                    </button>
                  );
                })
              ) : (
                <div className="px-3 py-3 text-xs text-slate-500 text-center">
                  Nama &ldquo;{searchQuery.trim()}&rdquo; tidak ada di daftar.
                </div>
              )}
            </div>

            <div className="p-1.5 border-t border-slate-100 bg-slate-50/70 space-y-1">
              {searchQuery.trim() && !exactMatchExists && (
                <button
                  type="button"
                  onClick={handleUseSearchedAsOther}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs sm:text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    Tambah &ldquo;{searchQuery.trim()}&rdquo; sebagai fasilitator
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenManualOther}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs sm:text-sm font-semibold text-navy-700 hover:bg-navy-50 rounded-xl transition-colors"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>+ Lainnya (Ketik nama baru)</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCustomActive && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="relative">
              <UserPlus className="w-4 h-4 text-navy-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={customInputRef}
                type="text"
                value={isPreset ? '' : value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={otherPlaceholder}
                className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                  error
                    ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
                    : 'border-navy-200 focus:ring-navy-600/25 focus:border-navy-700'
                }`}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
