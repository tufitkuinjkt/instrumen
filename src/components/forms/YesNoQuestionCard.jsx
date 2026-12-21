import { useEffect, useState } from 'react';
import { Check, MessageSquarePlus, X } from 'lucide-react';

export default function YesNoQuestionCard({
  item,
  value,
  note,
  error = false,
  showNoteOption = true,
  onChange,
  onNoteChange,
}) {
  const [showNote, setShowNote] = useState(Boolean(note));

  useEffect(() => {
    if (note) setShowNote(true);
  }, [note]);

  return (
    <div
      id={`item-${item.id}`}
      className={`scroll-mt-24 p-4 border rounded-2xl transition-colors ${
        error
          ? 'bg-rose-50/50 border-rose-400'
          : value
            ? 'bg-white border-slate-200'
            : 'bg-slate-50/60 border-slate-200/80'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex items-center justify-center min-w-[2rem] h-7 px-2 text-xs font-bold bg-navy-100 text-navy-800 rounded-lg shrink-0 mt-0.5">
            {item.no}
          </span>
          <div>
            <p className="text-sm font-medium text-slate-800 leading-relaxed">
              {item.text}
              <span className="text-rose-600 ml-1">*</span>
            </p>
            {error && (
              <p className="mt-1 text-xs font-semibold text-rose-600">
                Wajib pilih Ya atau Tidak.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-11 sm:pl-0">
          <button
            type="button"
            onClick={() => onChange(item.id, 'Ya')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold border rounded-xl transition-all duration-150 ${
              value === 'Ya'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
            }`}
          >
            <Check className="w-4 h-4" />
            Ya
          </button>

          <button
            type="button"
            onClick={() => onChange(item.id, 'Tidak')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold border rounded-xl transition-all duration-150 ${
              value === 'Tidak'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50 hover:border-rose-300'
            }`}
          >
            <X className="w-4 h-4" />
            Tidak
          </button>
        </div>
      </div>

      {showNoteOption && (
        <div className="mt-3 pl-11">
          {!showNote ? (
            <button
              type="button"
              onClick={() => setShowNote(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-700 transition-colors"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              Tambah catatan (opsional)
            </button>
          ) : (
            <input
              type="text"
              value={note || ''}
              onChange={(e) => onNoteChange(item.id, e.target.value)}
              placeholder="Catatan pemeriksaan (opsional)..."
              className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-700"
            />
          )}
        </div>
      )}
    </div>
  );
}
