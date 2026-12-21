import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Database, X } from 'lucide-react';
import Button from './Button';
import AlertBanner from './AlertBanner';
import { getGasEndpointUrl, saveGasEndpointOverride } from '../../utils/api';

export default function BackendSettingsModal({ isOpen, onClose }) {
  const [url, setUrl] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUrl(getGasEndpointUrl());
      setSaved(false);
    }
  }, [isOpen]);

  const handleSave = (e) => {
    e.preventDefault();
    saveGasEndpointOverride(url);
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-navy-50 text-navy-700 rounded-xl">
                  <Database className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Koneksi Google Apps Script
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <AlertBanner variant="info">
                Untuk produksi, atur variabel <code className="font-mono font-semibold">VITE_GAS_WEBAPP_URL</code> di Cloudflare Workers atau file <code className="font-mono font-semibold">.env</code>. Anda juga dapat menempelkan URL Web App di bawah ini untuk pengujian cepat pada browser ini.
              </AlertBanner>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  URL Web App Google Apps Script
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-700"
                />
              </div>

              {saved && (
                <AlertBanner variant="success">
                  URL endpoint tersimpan di browser ini.
                </AlertBanner>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" onClick={onClose}>
                  Tutup
                </Button>
                <Button type="submit" variant="primary">
                  Simpan URL
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
