import { motion } from 'framer-motion';

export default function ProgressBar({ value = 0, max = 100, label, color = 'navy' }) {
  const percentage = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  const barColors = {
    navy: 'bg-navy-700',
    emerald: 'bg-emerald-600',
    amber: 'bg-amber-500',
  };

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span>{label}</span>
          <span className="font-semibold text-slate-800">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="w-full h-2.5 bg-slate-100 border border-slate-200/70 rounded-xl overflow-hidden">
        <motion.div
          className={`h-full rounded-xl ${barColors[color] || barColors.navy}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
