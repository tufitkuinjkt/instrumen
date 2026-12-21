import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Send, Sparkles, X } from 'lucide-react';
import Button from '../ui/Button';
import AlertBanner from '../ui/AlertBanner';
import StatTile from '../ui/StatTile';

export default function ReviewSummaryModal({
  isOpen,
  onClose,
  onConfirmSubmit,
  isSubmitting = false,
  submitError = '',
  title = 'Ringkasan Sebelum Dikirim',
  subtitle = '',
  confirmLabel = 'Konfirmasi & Simpan',
  identity = {},
  stats = [],
  tableHeaders = [],
  tableRows = [],
  extraNotes = [],
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/55 backdrop-blur-sm overflow-y-auto no-print">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-3xl my-auto bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-5 py-4 bg-navy-700 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 bg-white/10 rounded-xl shrink-0">
                  <Sparkles className="w-4 h-4 text-navy-100" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold truncate">{title}</h2>
                  {subtitle && <p className="text-xs text-navy-100 truncate">{subtitle}</p>}
                </div>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="p-1.5 text-navy-100 hover:text-white hover:bg-white/10 rounded-xl disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Program/Kegiatan:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {identity.namaProgram || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Lokasi:</span>{' '}
                  <span className="font-semibold text-slate-900">{identity.lokasi || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Hari, Tanggal:</span>{' '}
                  <span className="font-semibold text-slate-900">{identity.hariTanggal || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Fasilitator:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {identity.namaFasilitator || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Supervisor/Observer:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {identity.namaSupervisor || '—'}
                  </span>
                </div>
                {identity.ruangan !== undefined && (
                  <div className="sm:col-span-2">
                    <span className="text-slate-500">Ruangan:</span>{' '}
                    <span className="font-semibold text-slate-900">{identity.ruangan || '—'}</span>
                  </div>
                )}
              </div>

              {stats.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {stats.map((stat) => (
                    <StatTile
                      key={stat.label}
                      label={stat.label}
                      value={stat.value}
                      sublabel={stat.sublabel}
                      icon={stat.icon}
                      tone={stat.tone}
                    />
                  ))}
                </div>
              )}

              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-100 text-slate-700 text-xs uppercase font-bold">
                      <tr>
                        {tableHeaders.map((col) => (
                          <th
                            key={col.label}
                            className={`px-3.5 py-2.5 ${
                              col.align === 'right'
                                ? 'text-right'
                                : col.align === 'center'
                                  ? 'text-center'
                                  : 'text-left'
                            }`}
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {tableRows.map((row) => (
                        <tr
                          key={row.key}
                          className={
                            row.isTotal
                              ? 'bg-emerald-50/80 font-bold text-emerald-950'
                              : 'hover:bg-slate-50/70'
                          }
                        >
                          {row.cells.map((cell, idx) => {
                            const align = tableHeaders[idx]?.align;
                            return (
                              <td
                                key={idx}
                                className={`px-3.5 py-2.5 ${
                                  align === 'right'
                                    ? 'text-right'
                                    : align === 'center'
                                      ? 'text-center'
                                      : 'text-left'
                                }`}
                              >
                                {cell}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {extraNotes.some((n) => (n.value || '').trim()) && (
                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2.5 text-xs sm:text-sm">
                  <p className="font-bold text-slate-800">Catatan & Kesimpulan Umum</p>
                  {extraNotes.map(
                    (note) =>
                      (note.value || '').trim() && (
                        <div key={note.label}>
                          <span className="font-semibold text-slate-700">{note.label}:</span>{' '}
                          <span className="text-slate-600 whitespace-pre-line">{note.value}</span>
                        </div>
                      )
                  )}
                </div>
              )}

              {submitError && <AlertBanner variant="error">{submitError}</AlertBanner>}
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
              <Button
                variant="outline"
                icon={ArrowLeft}
                disabled={isSubmitting}
                onClick={onClose}
              >
                Kembali Edit
              </Button>
              <Button
                variant="secondary"
                size="lg"
                icon={Send}
                loading={isSubmitting}
                onClick={onConfirmSubmit}
              >
                {isSubmitting ? 'Menyimpan ke Google Sheets...' : confirmLabel}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
