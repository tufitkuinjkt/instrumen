import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Check,
  ClipboardCheck,
  Copy,
  FileSearch,
  Home,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import Button from './Button';

export default function PageHeader({ title, subtitle, badgeText, onOpenBackendSettings }) {
  const location = useLocation();
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  };

  return (
    <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-navy-700 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {badgeText && (
                  <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold bg-navy-100 text-navy-800 rounded-lg">
                    {badgeText}
                  </span>
                )}
                <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {title}
                </h1>
              </div>
              {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                location.pathname === '/'
                  ? 'bg-navy-700 text-white border-navy-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              Portal
            </Link>

            <Link
              to="/instrumen-1"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                location.pathname === '/instrumen-1'
                  ? 'bg-navy-700 text-white border-navy-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Instrumen 1
            </Link>

            <Link
              to="/instrumen-5"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                location.pathname === '/instrumen-5'
                  ? 'bg-navy-700 text-white border-navy-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Instrumen 5
            </Link>

            <Link
              to="/tracking"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                location.pathname === '/tracking'
                  ? 'bg-navy-700 text-white border-navy-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <FileSearch className="w-3.5 h-3.5" />
              Tracking / Edit
            </Link>

            <Button
              variant="outline"
              size="sm"
              icon={copied ? Check : Copy}
              onClick={handleCopyUrl}
              title="Salin link halaman ini"
            >
              {copied ? 'Tersalin' : 'Salin Link'}
            </Button>

            {onOpenBackendSettings && (
              <Button
                variant="ghost"
                size="sm"
                icon={Settings}
                onClick={onOpenBackendSettings}
                title="Pengaturan Endpoint Google Apps Script"
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
