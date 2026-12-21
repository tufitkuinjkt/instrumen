export default function StatTile({ label, value, sublabel, icon: Icon, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-50 border-slate-200 text-slate-900',
    navy: 'bg-navy-50 border-navy-200 text-navy-900',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    amber: 'bg-amber-50 border-amber-200 text-amber-950',
  };

  const iconTones = {
    slate: 'bg-white text-slate-600 border-slate-200',
    navy: 'bg-white text-navy-700 border-navy-200',
    emerald: 'bg-white text-emerald-700 border-emerald-200',
    amber: 'bg-white text-amber-700 border-amber-200',
  };

  return (
    <div className={`p-4 border rounded-2xl ${tones[tone] || tones.slate}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium opacity-75">{label}</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold tracking-tight">{value}</p>
          {sublabel && <p className="mt-0.5 text-xs opacity-70">{sublabel}</p>}
        </div>
        {Icon && (
          <div className={`p-2 border rounded-xl ${iconTones[tone] || iconTones.slate}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
    </div>
  );
}
