import { useEffect, useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { INSTRUMEN_1_SCALE } from '../../data/instrumen1';

const COLOR_STYLES = {
  rose: {
    active: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    activeBadge: 'bg-white/20 text-white',
    idle: 'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:bg-rose-50/50',
    idleBadge: 'bg-rose-100 text-rose-700',
  },
  amber: {
    active: 'bg-amber-500 text-white border-amber-500 shadow-sm',
    activeBadge: 'bg-white/20 text-white',
    idle: 'bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50/50',
    idleBadge: 'bg-amber-100 text-amber-800',
  },
  sky: {
    active: 'bg-sky-600 text-white border-sky-600 shadow-sm',
    activeBadge: 'bg-white/20 text-white',
    idle: 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50/50',
    idleBadge: 'bg-sky-100 text-sky-700',
  },
  emerald: {
    active: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
    activeBadge: 'bg-white/20 text-white',
    idle: 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50',
    idleBadge: 'bg-emerald-100 text-emerald-700',
  },
};

export default function ScaleQuestionCard({
  item,
  score,
  note,
  error = false,
  onScoreChange,
  onNoteChange,
}) {
  const [showNote, setShowNote] = useState(Boolean(note));

  useEffect(() => {
    if (note) setShowNote(true);
  }, [note]);

  return (
    <div
      id={`item-${item.id}`}
      className={`scroll-mt-24 p-4 border rounded-2xl transition-colors space-y-3 ${
        error
          ? 'bg-rose-50/50 border-rose-400'
          : score
            ? 'bg-white border-slate-200'
            : 'bg-slate-50/60 border-slate-200/80'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex items-center justify-center w-7 h-7 text-xs font-bold bg-navy-100 text-navy-800 rounded-lg shrink-0 mt-0.5">
          {item.no}
        </span>
        <div>
          <p className="text-sm font-medium text-slate-800 leading-relaxed">
            {item.text}
            <span className="text-rose-600 ml-1">*</span>
          </p>
          {error && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              Wajib pilih skor 1–4.
            </p>
          )}
        </div>
      </div>

      <div className="pl-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {INSTRUMEN_1_SCALE.map((opt) => {
          const isSelected = Number(score) === opt.value;
          const style = COLOR_STYLES[opt.color] || COLOR_STYLES.sky;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onScoreChange(item.id, opt.value)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-left border rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-navy-600/25 ${
                isSelected ? style.active : style.idle
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 text-xs font-bold rounded-lg shrink-0 ${
                  isSelected ? style.activeBadge : style.idleBadge
                }`}
              >
                {opt.shortLabel}
              </span>
              <span className="text-xs font-medium leading-snug">{opt.label}</span>
            </button>
          );
        })}
      </div>

      <div className="pl-10">
        {!showNote ? (
          <button
            type="button"
            onClick={() => setShowNote(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-700 transition-colors"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            Tambah catatan indikator (opsional)
          </button>
        ) : (
          <input
            type="text"
            value={note || ''}
            onChange={(e) => onNoteChange(item.id, e.target.value)}
            placeholder="Catatan observer untuk indikator ini (opsional)..."
            className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-700"
          />
        )}
      </div>
    </div>
  );
}
