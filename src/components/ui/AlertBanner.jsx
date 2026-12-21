import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  info: {
    container: 'bg-navy-50/80 border-navy-200 text-navy-900',
    icon: Info,
    iconColor: 'text-navy-700',
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-950',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-950',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
};

export default function AlertBanner({ variant = 'info', title, children, className = '' }) {
  const style = STYLES[variant] || STYLES.info;
  const Icon = style.icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-4 border rounded-2xl text-sm leading-relaxed ${style.container} ${className}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.iconColor}`} />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="opacity-90">{children}</div>
      </div>
    </div>
  );
}
