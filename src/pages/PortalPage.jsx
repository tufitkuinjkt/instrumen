import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Database,
  FileSearch,
  GraduationCap,
  Settings,
} from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import AlertBanner from '../components/ui/AlertBanner';
import { getGasEndpointUrl } from '../utils/api';

const FORMS = [
  {
    code: 'Instrumen 1',
    path: '/instrumen-1',
    title: 'Observasi Tatap Muka di Kelas',
    description:
      'Penilaian pelaksanaan pembelajaran di kelas meliputi Kegiatan Awal, Kegiatan Inti (pendekatan MODERAT), Kegiatan Penutup, serta Kesimpulan dan Rekomendasi.',
    stats: ['3 Bagian Utama', '30 Indikator (Skala 1–4)', 'Skor Maksimum 120'],
    icon: GraduationCap,
    accent: 'bg-navy-50 text-navy-700 border-navy-200',
  },
  {
    code: 'Instrumen 5',
    path: '/instrumen-5',
    title: 'Supervisi Administrasi dan Sarana Prasarana',
    description:
      'Pemeriksaan kelengkapan buku panduan, daftar hadir, pengaturan kelas di LMS, prasarana, serta sarana pelatihan dengan perhitungan persentase pemenuhan otomatis.',
    stats: ['5 Bagian (A, B, C, E, F)', '25 Butir (Ya / Tidak)', 'Rekap Pemenuhan Otomatis'],
    icon: Building2,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

export default function PortalPage({ onOpenBackendSettings }) {
  const [copiedPath, setCopiedPath] = useState('');
  const isConnected = Boolean(getGasEndpointUrl());

  const handleCopyFormLink = async (path) => {
    const fullUrl = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedPath(path);
      setTimeout(() => setCopiedPath(''), 2000);
    } catch {
      // Abaikan jika clipboard diblokir
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PageHeader
        title="Portal Instrumen Supervisi PPKB Guru PAI"
        subtitle="Direktorat Pendidikan Agama Islam · Kementerian Agama RI"
        badgeText="Penjamin Mutu"
        onOpenBackendSettings={onOpenBackendSettings}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-navy-700 text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-navy-800"
        >
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-navy-50 text-xs font-semibold rounded-lg">
              <ClipboardList className="w-3.5 h-3.5" />
              Formulir Digital Terintegrasi Google Sheets
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Pilih Instrumen Supervisi yang Akan Diisi
            </h2>
            <p className="text-sm text-navy-100 leading-relaxed">
              Setiap instrumen memiliki tautan terpisah agar mudah dibagikan kepada observer dan
              supervisor di lapangan. Seluruh skor, rata-rata, dan persentase dihitung otomatis
              sebelum tersimpan ke database Google Sheets.
            </p>
          </div>
        </motion.div>

        {!isConnected ? (
          <AlertBanner variant="warning" title="Endpoint Google Apps Script Belum Terhubung">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p>
                Tampilan form sudah siap digunakan, namun penyimpanan online memerlukan URL Web
                App Google Apps Script (<code className="font-mono">VITE_GAS_WEBAPP_URL</code>).
              </p>
              <Button
                variant="outline"
                size="sm"
                icon={Settings}
                onClick={onOpenBackendSettings}
                className="shrink-0"
              >
                Atur URL Sekarang
              </Button>
            </div>
          </AlertBanner>
        ) : (
          <AlertBanner variant="success" title="Database Google Sheets Siap Digunakan">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Database className="w-4 h-4" />
                Koneksi endpoint Google Apps Script aktif.
              </span>
              <button
                type="button"
                onClick={onOpenBackendSettings}
                className="text-xs font-semibold underline text-emerald-800 hover:text-emerald-950 text-left sm:text-right"
              >
                Ubah URL Endpoint
              </button>
            </div>
          </AlertBanner>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {FORMS.map((form, idx) => {
            const Icon = form.icon;
            const isCopied = copiedPath === form.path;

            return (
              <Card key={form.path} delay={0.08 * (idx + 1)} className="flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 border rounded-xl ${form.accent}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          {form.code}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 leading-snug">
                          {form.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{form.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {form.stats.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <code className="px-2.5 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-600 truncate">
                    {form.path}
                  </code>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={isCopied ? Check : Copy}
                      onClick={() => handleCopyFormLink(form.path)}
                    >
                      {isCopied ? 'Link Tersalin' : 'Salin Link'}
                    </Button>
                    <Link to={form.path}>
                      <Button variant="primary" size="sm">
                        Buka Form
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Card delay={0.24} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl shrink-0">
              <FileSearch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Tracking & Edit Data Responden
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Sudah mengirim form dan perlu memperbaiki jawaban? Masukkan nomor responden dari
                pengelola database pada menu Tracking.
              </p>
            </div>
          </div>
          <Link to="/tracking" className="shrink-0">
            <Button variant="outline" icon={FileSearch}>
              Buka Tracking / Edit
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </Card>
      </main>
    </div>
  );
}
