import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Printer, RotateCcw, X } from 'lucide-react';
import Button from './Button';

export default function SuccessModal({
  isOpen,
  onClose,
  onResetNew,
  isEditMode = false,
  instrumentTitle,
  highlights = [],
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm no-print">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="p-6 text-center space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="w-14 h-14 mx-auto bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">
                  {isEditMode ? 'Perubahan Berhasil Disimpan' : 'Data Berhasil Disimpan'}
                </h2>
                <p className="text-sm text-slate-500">{instrumentTitle}</p>
              </div>

              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
                Jika di kemudian hari perlu mengubah isian, silakan hubungi pengelola database untuk
                meminta nomor responden Anda dan gunakan menu <strong>Tracking / Edit</strong>.
              </p>

              {highlights.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 text-left">
                  {highlights.map((item) => (
                    <div
                      key={item.label}
                      className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl"
                    >
                      <p className="text-xs text-slate-500">{item.label}</p>
                      <p className="mt-0.5 text-base font-bold text-slate-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  icon={Printer}
                  onClick={() => window.print()}
                >
                  Cetak / PDF
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  icon={RotateCcw}
                  onClick={onResetNew}
                >
                  Isi Form Baru
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
