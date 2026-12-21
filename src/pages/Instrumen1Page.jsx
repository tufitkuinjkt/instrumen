import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Award, BarChart3, CheckCircle2, FileText, RotateCcw, Send, X } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import AlertBanner from '../components/ui/AlertBanner';
import ProgressBar from '../components/ui/ProgressBar';
import SuccessModal from '../components/ui/SuccessModal';
import IdentitySection from '../components/forms/IdentitySection';
import ScaleQuestionCard from '../components/forms/ScaleQuestionCard';
import ReviewSummaryModal from '../components/forms/ReviewSummaryModal';
import {
  ALL_INSTRUMEN_1_ITEMS,
  INSTRUMEN_1_CONCLUSION_FIELDS,
  INSTRUMEN_1_IDENTITY_FIELDS,
  INSTRUMEN_1_META,
  INSTRUMEN_1_SCALE,
  INSTRUMEN_1_SECTIONS,
} from '../data/instrumen1';
import {
  calculateInstrumen1Summary,
  formatPercent,
  formatScore,
} from '../utils/calculations';
import { submitToGoogleSheet } from '../utils/api';
import { useLocalDraft } from '../hooks/useLocalDraft';

const INITIAL_DRAFT = {
  identity: {
    namaProgram: '',
    lokasi: '',
    hariTanggal: '',
    namaFasilitator: '',
    namaSupervisor: '',
  },
  scores: {},
  notes: {},
  conclusion: {
    kelebihan: '',
    areaDitingkatkan: '',
    umpanBalik: '',
  },
};

function normalizeEditDraft1(editData) {
  return {
    identity: { ...INITIAL_DRAFT.identity, ...(editData?.identity || {}) },
    scores: { ...(editData?.scores || {}) },
    notes: { ...(editData?.notes || {}) },
    conclusion: { ...INITIAL_DRAFT.conclusion, ...(editData?.conclusion || {}) },
  };
}

export default function Instrumen1Page({ onOpenBackendSettings }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [storedDraft, setStoredDraft, clearStoredDraft] = useLocalDraft(
    'ppkb_draft_instrumen_1',
    INITIAL_DRAFT
  );
  const [editingId, setEditingId] = useState(() => location.state?.editData?.responseId || '');
  const [editDraft, setEditDraft] = useState(() =>
    location.state?.editData ? normalizeEditDraft1(location.state.editData) : INITIAL_DRAFT
  );

  const [identityErrors, setIdentityErrors] = useState({});
  const [missingItemIds, setMissingItemIds] = useState([]);
  const [conclusionErrors, setConclusionErrors] = useState({});
  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    const incoming = location.state?.editData;
    if (incoming && incoming.responseId) {
      setEditingId(incoming.responseId);
      setEditDraft(normalizeEditDraft1(incoming));
      setIdentityErrors({});
      setMissingItemIds([]);
      setConclusionErrors({});
      setValidationError('');
      setSubmitError('');
      setSuccessData(null);
      setResetCount((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.state]);

  const isEditMode = Boolean(editingId);
  const draft = isEditMode ? editDraft : storedDraft;
  const setDraft = isEditMode ? setEditDraft : setStoredDraft;

  const summary = useMemo(() => calculateInstrumen1Summary(draft.scores), [draft.scores]);

  const handleIdentityChange = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      identity: { ...prev.identity, [key]: value },
    }));
    if (identityErrors[key]) {
      setIdentityErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (validationError) setValidationError('');
  };

  const handleScoreChange = (itemId, val) => {
    setDraft((prev) => ({
      ...prev,
      scores: { ...prev.scores, [itemId]: val },
    }));
    setMissingItemIds((prev) => prev.filter((id) => id !== itemId));
    if (validationError) setValidationError('');
  };

  const handleNoteChange = (itemId, text) => {
    setDraft((prev) => ({
      ...prev,
      notes: { ...prev.notes, [itemId]: text },
    }));
  };

  const handleConclusionChange = (key, text) => {
    setDraft((prev) => ({
      ...prev,
      conclusion: { ...prev.conclusion, [key]: text },
    }));
    if (conclusionErrors[key]) {
      setConclusionErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (validationError) setValidationError('');
  };

  const handleOpenReview = () => {
    setValidationError('');
    setSubmitError('');

    const idErrs = {};
    INSTRUMEN_1_IDENTITY_FIELDS.forEach((field) => {
      if (field.required && !(draft.identity[field.key] || '').trim()) {
        idErrs[field.key] = `${field.label} wajib diisi.`;
      }
    });

    const missingIds = ALL_INSTRUMEN_1_ITEMS.filter(
      (item) => !(Number(draft.scores[item.id]) >= 1 && Number(draft.scores[item.id]) <= 4)
    ).map((item) => item.id);

    const concErrs = {};
    INSTRUMEN_1_CONCLUSION_FIELDS.forEach((field) => {
      if (!(draft.conclusion[field.key] || '').trim()) {
        concErrs[field.key] = `${field.label} wajib diisi.`;
      }
    });

    setIdentityErrors(idErrs);
    setMissingItemIds(missingIds);
    setConclusionErrors(concErrs);

    const hasIdentityErr = Object.keys(idErrs).length > 0;
    const hasMissingItems = missingIds.length > 0;
    const hasConclusionErr = Object.keys(concErrs).length > 0;

    if (hasIdentityErr || hasMissingItems || hasConclusionErr) {
      const parts = [];
      if (hasIdentityErr) parts.push('data identitas belum lengkap');
      if (hasMissingItems) parts.push(`${missingIds.length} indikator belum diberi skor`);
      if (hasConclusionErr) parts.push('kesimpulan & rekomendasi belum lengkap');

      setValidationError(`Semua isian instrumen wajib diisi (${parts.join(', ')}).`);

      if (hasIdentityErr) {
        document.getElementById('identity-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      } else if (hasMissingItems) {
        document.getElementById(`item-${missingIds[0]}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      } else {
        const firstConcKey = Object.keys(concErrs)[0];
        document.getElementById(`conclusion-${firstConcKey}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
      return;
    }

    setIsReviewOpen(true);
  };

  const handleConfirmSubmit = async () => {
    setSubmitError('');
    const responseId = isEditMode
      ? editingId
      : `I1-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      action: isEditMode ? 'update' : 'create',
      instrument: 'instrumen_1',
      responseId,
      submittedAt: new Date().toISOString(),
      identity: draft.identity,
      scores: draft.scores,
      notes: draft.notes,
      conclusion: draft.conclusion,
      summary: {
        sections: summary.sections.map((s) => ({
          id: s.id,
          title: s.title,
          jumlahButir: s.jumlahButir,
          butirTerisi: s.butirTerisi,
          totalSkor: s.totalSkor,
          skorMaksimum: s.skorMaksimum,
          rataRata: s.rataRata !== null ? Number(s.rataRata.toFixed(2)) : null,
          persentase: Number((s.persentase * 100).toFixed(1)),
          aspects: s.aspectSummaries.map((a) => ({
            code: a.code,
            average: a.average !== null ? Number(a.average.toFixed(2)) : null,
          })),
        })),
        overall: {
          jumlahButir: summary.overall.jumlahButir,
          butirTerisi: summary.overall.butirTerisi,
          totalSkor: summary.overall.totalSkor,
          skorMaksimum: summary.overall.skorMaksimum,
          rataRata:
            summary.overall.rataRata !== null
              ? Number(summary.overall.rataRata.toFixed(2))
              : null,
          persentase: Number((summary.overall.persentase * 100).toFixed(1)),
        },
      },
    };

    try {
      setIsSubmitting(true);
      await submitToGoogleSheet(payload);
      setIsReviewOpen(false);
      setSuccessData({
        isEditMode,
        rataRata: formatScore(summary.overall.rataRata),
        persentase: formatPercent(summary.overall.persentase),
        terisi: `${summary.overall.butirTerisi} / ${summary.overall.jumlahButir}`,
        fasilitator: draft.identity.namaFasilitator || '—',
      });
    } catch (err) {
      setSubmitError(err.message || 'Terjadi kesalahan saat mengirim data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExitEditMode = () => {
    setEditingId('');
    setEditDraft(INITIAL_DRAFT);
    setIdentityErrors({});
    setMissingItemIds([]);
    setConclusionErrors({});
    setValidationError('');
    setSubmitError('');
    setResetCount((prev) => prev + 1);
    navigate('/instrumen-1', { replace: true, state: null });
  };

  const handleResetAll = () => {
    if (isEditMode) {
      setEditingId('');
      setEditDraft(INITIAL_DRAFT);
      navigate('/instrumen-1', { replace: true, state: null });
    } else {
      clearStoredDraft();
    }
    setIdentityErrors({});
    setMissingItemIds([]);
    setConclusionErrors({});
    setValidationError('');
    setSubmitError('');
    setIsReviewOpen(false);
    setSuccessData(null);
    setResetCount((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <PageHeader
        title={INSTRUMEN_1_META.title}
        subtitle={INSTRUMEN_1_META.subtitle}
        badgeText={INSTRUMEN_1_META.code}
        onOpenBackendSettings={onOpenBackendSettings}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Card padding="p-4 sm:p-5" className="no-print space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-700">
                Progres Pengisian Indikator (Wajib Semua)
              </p>
              <p className="text-sm text-slate-600">
                {summary.overall.butirTerisi} dari {summary.overall.jumlahButir} butir terisi
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={handleResetAll}
              className="self-start sm:self-center text-slate-500"
            >
              Reset Draft
            </Button>
          </div>

          <ProgressBar
            value={summary.overall.butirTerisi}
            max={summary.overall.jumlahButir}
            label="Kelengkapan Butir"
          />

          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-700 mb-2">Keterangan Skala Penilaian:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {INSTRUMEN_1_SCALE.map((scale) => (
                <div
                  key={scale.value}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-700"
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 font-bold bg-navy-700 text-white rounded-md shrink-0">
                    {scale.value}
                  </span>
                  <span className="leading-tight">{scale.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {isEditMode && (
          <AlertBanner variant="warning" title="Mode Edit Data Responden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p>
                Seluruh jawaban awal telah dimuat. Silakan ubah bagian yang diperlukan lalu klik{' '}
                <strong>Simpan Perubahan Observasi</strong> di bagian bawah.
              </p>
              <Button
                variant="outline"
                size="sm"
                icon={X}
                onClick={handleExitEditMode}
                className="shrink-0"
              >
                Batalkan Edit
              </Button>
            </div>
          </AlertBanner>
        )}

        {validationError && <AlertBanner variant="error">{validationError}</AlertBanner>}

        <div id="identity-section" className="scroll-mt-24">
          <IdentitySection
            key={resetCount}
            fields={INSTRUMEN_1_IDENTITY_FIELDS}
            values={draft.identity}
            onChange={handleIdentityChange}
            errors={identityErrors}
          />
        </div>

        {INSTRUMEN_1_SECTIONS.map((section) => {
          const secSummary = summary.sections.find((s) => s.id === section.id);
          return (
            <section key={section.id} className="space-y-4">
              <Card variant="navy" padding="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold">{section.title}</h2>
                    <p className="text-xs text-navy-100">{INSTRUMEN_1_META.instruction}</p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 bg-white/15 text-white text-xs font-semibold rounded-xl self-start sm:self-center">
                    Terisi: {secSummary?.butirTerisi || 0} / {secSummary?.jumlahButir || 0}
                  </span>
                </div>
              </Card>

              {section.aspects.map((aspect) => (
                <Card key={`${section.id}-${aspect.code}`} className="space-y-4">
                  <div className="flex items-start sm:items-center gap-2.5 pb-3 border-b border-slate-100">
                    <span className="inline-flex items-center justify-center w-8 h-8 text-sm font-bold bg-navy-700 text-white rounded-xl shrink-0">
                      {aspect.code}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {aspect.title}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {aspect.items.map((item) => (
                      <ScaleQuestionCard
                        key={item.id}
                        item={item}
                        score={draft.scores[item.id]}
                        note={draft.notes[item.id]}
                        error={missingItemIds.includes(item.id)}
                        onScoreChange={handleScoreChange}
                        onNoteChange={handleNoteChange}
                      />
                    ))}
                  </div>
                </Card>
              ))}
            </section>
          );
        })}

        <Card className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 bg-navy-50 text-navy-700 rounded-xl">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kesimpulan dan Rekomendasi Umum
              </h2>
              <p className="text-xs text-slate-500">
                Wajib diisi sebagai catatan umum observer terhadap proses pembelajaran di kelas.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {INSTRUMEN_1_CONCLUSION_FIELDS.map((field) => {
              const err = conclusionErrors[field.key];
              return (
                <div key={field.key}>
                  <label
                    htmlFor={`conclusion-${field.key}`}
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    {field.label}
                    <span className="text-rose-600 ml-1">*</span>
                  </label>
                  <textarea
                    id={`conclusion-${field.key}`}
                    rows={3}
                    value={draft.conclusion[field.key] || ''}
                    onChange={(e) => handleConclusionChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={`scroll-mt-24 w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 ${
                      err
                        ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500/20 focus:border-rose-500'
                        : 'border-slate-300 focus:ring-navy-600/25 focus:border-navy-700'
                    }`}
                  />
                  {err && <p className="mt-1 text-xs font-semibold text-rose-600">{err}</p>}
                </div>
              );
            })}
          </div>
        </Card>

        {validationError && <AlertBanner variant="error">{validationError}</AlertBanner>}

        <Card className="no-print flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-600">
            Pastikan seluruh identitas, 30 indikator, dan kesimpulan telah terisi sebelum mengirim.
          </div>
          <Button
            variant="secondary"
            size="lg"
            icon={Send}
            onClick={handleOpenReview}
            className="shrink-0"
          >
            {isEditMode ? 'Simpan Perubahan Observasi' : 'Kirim Hasil Observasi'}
          </Button>
        </Card>
      </main>

      <ReviewSummaryModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirmSubmit={handleConfirmSubmit}
        isSubmitting={isSubmitting}
        submitError={submitError}
        title={isEditMode ? 'Ringkasan Perubahan Sebelum Disimpan' : 'Ringkasan Skor Sebelum Dikirim'}
        subtitle={INSTRUMEN_1_META.title}
        confirmLabel={isEditMode ? 'Konfirmasi & Simpan Perubahan' : 'Konfirmasi & Simpan'}
        identity={draft.identity}
        stats={[
          {
            label: 'Butir Terisi',
            value: `${summary.overall.butirTerisi} / ${summary.overall.jumlahButir}`,
            sublabel: `Total skor: ${summary.overall.totalSkor} dari ${summary.overall.skorMaksimum}`,
            icon: CheckCircle2,
            tone: 'navy',
          },
          {
            label: 'Rata-rata Keseluruhan',
            value: formatScore(summary.overall.rataRata),
            sublabel: 'Dari seluruh butir terisi (1–4)',
            icon: BarChart3,
            tone: 'slate',
          },
          {
            label: 'Persentase Capaian',
            value: formatPercent(summary.overall.persentase),
            sublabel: 'Terhadap skor maksimum 120',
            icon: Award,
            tone: 'emerald',
          },
        ]}
        tableHeaders={[
          { label: 'No.', align: 'left' },
          { label: 'Bagian', align: 'left' },
          { label: 'Terisi', align: 'center' },
          { label: 'Skor / Maks', align: 'center' },
          { label: 'Rata-rata', align: 'right' },
          { label: 'Capaian', align: 'right' },
        ]}
        tableRows={[
          ...summary.sections.map((sec) => ({
            key: sec.id,
            cells: [
              sec.no,
              sec.title,
              `${sec.butirTerisi} / ${sec.jumlahButir}`,
              `${sec.totalSkor} / ${sec.skorMaksimum}`,
              formatScore(sec.rataRata),
              formatPercent(sec.persentase),
            ],
          })),
          {
            key: 'total',
            isTotal: true,
            cells: [
              '',
              'Keseluruhan (semua butir terisi)',
              `${summary.overall.butirTerisi} / ${summary.overall.jumlahButir}`,
              `${summary.overall.totalSkor} / ${summary.overall.skorMaksimum}`,
              formatScore(summary.overall.rataRata),
              formatPercent(summary.overall.persentase),
            ],
          },
        ]}
        extraNotes={INSTRUMEN_1_CONCLUSION_FIELDS.map((f) => ({
          label: f.label,
          value: draft.conclusion[f.key],
        }))}
      />

      <SuccessModal
        isOpen={Boolean(successData)}
        onClose={() => setSuccessData(null)}
        onResetNew={handleResetAll}
        isEditMode={Boolean(successData?.isEditMode)}
        instrumentTitle={INSTRUMEN_1_META.title}
        highlights={
          successData
            ? [
                { label: 'Butir Terisi', value: successData.terisi },
                { label: 'Rata-rata Skor', value: successData.rataRata },
                { label: 'Persentase Capaian', value: successData.persentase },
                { label: 'Fasilitator', value: successData.fasilitator },
              ]
            : []
        }
      />
    </div>
  );
}
