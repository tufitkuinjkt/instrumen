import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileSearch, KeyRound, ShieldAlert } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import AlertBanner from '../components/ui/AlertBanner';
import { lookupResponseById } from '../utils/api';

export default function TrackingPage({ onOpenBackendSettings }) {
  const navigate = useNavigate();
  const [responseId, setResponseId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = responseId.trim();
    if (!trimmed) {
      setError('Masukkan nomor responden yang diberikan oleh pengelola database.');
      return;
    }

    setError('');
    try {
      setIsSearching(true);
      const result = await lookupResponseById(trimmed);

      if (result.instrument === 'instrumen_1') {
        navigate('/instrumen-1', { state: { editData: result.data } });
        return;
      }

      if (result.instrument === 'instrumen_5') {
        navigate('/instrumen-5', { state: { editData: result.data } });
        return;
      }

      setError('Instrumen untuk nomor responden tersebut tidak dikenali.');
    } catch (err) {
      setError(err.message || 'Gagal mencari nomor responden di database.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PageHeader
        title="Tracking & Edit Data Responden"
        subtitle="Supervisi PPKB Guru PAI · Direktorat Pendidikan Agama Islam, Kementerian Agama RI"
        badgeText="Tracking"
        onOpenBackendSettings={onOpenBackendSettings}
      />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Card className="space-y-5">
          <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
            <div className="p-3 bg-navy-50 text-navy-700 border border-navy-200 rounded-xl shrink-0">
              <FileSearch className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Cari Data Berdasarkan Nomor Responden
              </h2>
              <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">
                Masukkan nomor responden yang Anda peroleh dari pengelola database Google Sheets
                untuk menampilkan seluruh jawaban awal dan melakukan pembaruan data.
              </p>
            </div>
          </div>

          <AlertBanner variant="info" title="Butuh Nomor Responden?">
            Nomor responden tidak ditampilkan setelah pengisian demi keamanan data. Silakan minta
            nomor responden kepada admin/pengelola database apabila terdapat bagian yang perlu
            diperbaiki.
          </AlertBanner>

          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label
                htmlFor="tracking-response-id"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Nomor Responden <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="tracking-response-id"
                  type="text"
                  value={responseId}
                  onChange={(e) => {
                    setResponseId(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: I1-M9X8K2... atau I5-M9X8K2..."
                  className="w-full pl-10 pr-4 py-3 text-sm font-mono bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-600/25 focus:border-navy-700"
                />
              </div>
            </div>

            {error && (
              <AlertBanner variant="error" title="Data Tidak Ditemukan">
                <div className="flex items-start gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 hidden" />
                  <span>{error}</span>
                </div>
              </AlertBanner>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSearching}
              icon={FileSearch}
              className="w-full"
            >
              {isSearching ? 'Mencari di Google Sheets...' : 'Buka & Edit Jawaban'}
              {!isSearching && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
