import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, FileText, PieChart, RotateCcw, Send, X, XCircle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import AlertBanner from '../components/ui/AlertBanner';
import ProgressBar from '../components/ui/ProgressBar';
import SuccessModal from '../components/ui/SuccessModal';
import IdentitySection from '../components/forms/IdentitySection';
import YesNoQuestionCard from '../components/forms/YesNoQuestionCard';
import ReviewSummaryModal from '../components/forms/ReviewSummaryModal';
import {
  ALL_INSTRUMEN_5_ITEMS,
  INSTRUMEN_5_IDENTITY_FIELDS,
  INSTRUMEN_5_META,
  INSTRUMEN_5_SECTIONS,
} from '../data/instrumen5';
import { calculateInstrumen5Summary, formatPercent } from '../utils/calculations';
import { submitToGoogleSheet } from '../utils/api';
import { useLocalDraft } from '../hooks/useLocalDraft';

const INITIAL_DRAFT = {
  identity: {
    namaProgram: '',
    lokasi: '',
    hariTanggal: '',
    namaFasilitator: '',
    namaSupervisor: '',
    ruangan: '',
  },
  answers: {},
  notes: {},
  generalNote: '',
};

function normalizeEditDraft5(editData) {
  return {
    identity: { ...INITIAL_DRAFT.identity, ...(editData?.identity || {}) },
    answers: { ...(editData?.answers || {}) },
    notes: { ...(editData?.notes || {}) },
    generalNote: editData?.generalNote || '',
  };
}

export default function Instrumen5Page({ onOpenBackendSettings }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [storedDraft, setStoredDraft, clearStoredDraft] = useLocalDraft(
    'ppkb_draft_instrumen_5',
    INITIAL_DRAFT
  );
  const [editingId, setEditingId] = useState(() => location.state?.editData?.responseId || '');
  const [editDraft, setEditDraft] = useState(() =>
    location.state?.editData ? normalizeEditDraft5(location.state.editData) : INITIAL_DRAFT
  );

  const [identityErrors, setIdentityErrors] = useState({});
  const [missingItemIds, setMissingItemIds] = useState([]);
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
      setEditDraft(normalizeEditDraft5(incoming));
      setIdentityErrors({});
      setMissingItemIds([]);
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

  const summary = useMemo(() => calculateInstrumen5Summary(draft.answers), [draft.answers]);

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

  const handleAnswerChange = (itemId, val) => {
    setDraft((prev) => ({
      ...prev,
      answers: { ...prev.answers, [itemId]: val },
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

  const handleOpenReview = () => {
    setValidationError('');
    setSubmitError('');

    const idErrs = {};
    INSTRUMEN_5_IDENTITY_FIELDS.forEach((field) => {
      if (field.required && !(draft.identity[field.key] || '').trim()) {
        idErrs[field.key] = `${field.label} wajib diisi.`;
      }
    });

    const missingIds = ALL_INSTRUMEN_5_ITEMS.filter(
      (item) => draft.answers[item.id] !== 'Ya' && draft.answers[item.id] !== 'Tidak'
    ).map((item) => item.id);

    setIdentityErrors(idErrs);
    setMissingItemIds(missingIds);

    const hasIdentityErr = Object.keys(idErrs).length > 0;
    const hasMissingItems = missingIds.length > 0;

    if (hasIdentityErr || hasMissingItems) {
      const parts = [];
      if (hasIdentityErr) parts.push('data identitas belum lengkap');
      if (hasMissingItems) parts.push(`${missingIds.length} butir pemeriksaan belum dijawab`);

      setValidationError(`Semua isian instrumen wajib diisi (${parts.join(', ')}).`);

      if (hasIdentityErr) {
        document.getElementById('identity-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      } else {
        document.getElementById(`item-${missingIds[0]}`)?.scrollIntoView({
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
      : `I5-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      action: isEditMode ? 'update' : 'create',
      instrument: 'instrumen_5',
      responseId,
      submittedAt: new Date().toISOString(),
      identity: draft.identity,
      answers: draft.answers,
      notes: draft.notes,
      generalNote: draft.generalNote || '',
      summary: {
        sections: summary.sections.map((s) => ({
          code: s.code,
          title: s.title,
          jumlahButir: s.jumlahButir,
          ya: s.ya,
          tidak: s.tidak,
          persentaseYa: s.persentaseYa !== null ? Number((s.persentaseYa * 100).toFixed(1)) : null,
        })),
        overall: {
          jumlahButir: summary.overall.jumlahButir,
          ya: summary.overall.ya,
          tidak: summary.overall.tidak,
          terjawab: summary.overall.terjawab,
          persentaseYa:
            summary.overall.persentaseYa !== null
              ? Number((summary.overall.persentaseYa * 100).toFixed(1))
              : null,
        },
      },
    };

    try {
      setIsSubmitting(true);
      await submitToGoogleSheet(payload);
      setIsReviewOpen(false);
      setSuccessData({
        isEditMode,
        ya: String(summary.overall.ya),
        tidak: String(summary.overall.tidak),
        persentaseYa: formatPercent(summary.overall.persentaseYa),
        terjawab: `${summary.overall.terjawab} / ${summary.overall.jumlahButir}`,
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
    setValidationError('');
    setSubmitError('');
    setResetCount((prev) => prev + 1);
    navigate('/instrumen-5', { replace: true, state: null });
  };

  const handleResetAll = () => {
    if (isEditMode) {
      setEditingId('');
      setEditDraft(INITIAL_DRAFT);
      navigate('/instrumen-5', { replace: true, state: null });
    } else {
      clearStoredDraft();
    }
    setIdentityErrors({});
    setMissingItemIds([]);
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
        title={INSTRUMEN_5_META.title}
        subtitle={INSTRUMEN_5_META.subtitle}
        badgeText={INSTRUMEN_5_META.code}
        onOpenBackendSettings={onOpenBackendSettings}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Card padding="p-4 sm:p-5" className="no-print space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-700">
                Progres Pemeriksaan Administrasi & Sarpras (Wajib Semua)
              </p>
              <p className="text-sm text-slate-600">
                {summary.overall.terjawab} dari {summary.overall.jumlahButir} butir terjawab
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
            value={summary.overall.terjawab}
            max={summary.overall.jumlahButir}
            label="Kelengkapan Pemeriksaan"
            color="emerald"
          />
        </Card>

        {isEditMode && (
          <AlertBanner variant="warning" title="Mode Edit Data Responden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p>
                Seluruh jawaban awal telah dimuat. Silakan ubah bagian yang diperlukan lalu klik{' '}
                <strong>Simpan Perubahan Supervisi</strong> di bagian bawah.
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
            fields={INSTRUMEN_5_IDENTITY_FIELDS}
            values={draft.identity}
            onChange={handleIdentityChange}
            errors={identityErrors}
          />
        </div>

        {INSTRUMEN_5_SECTIONS.map((section) => {
          const secSummary = summary.sections.find((s) => s.code === section.code);
          return (
            <Card key={section.code} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-8 h-8 text-sm font-bold bg-navy-700 text-white rounded-xl shrink-0">
                    {section.code}
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      {section.title}
                    </h2>
                    <p className="text-xs text-slate-500">{INSTRUMEN_5_META.instruction}</p>
                  </div>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg self-start sm:self-center">
                  Terjawab: {secSummary?.terjawab || 0} / {secSummary?.jumlahButir || 0}
                </span>
              </div>

              <div className="space-y-3">
                {section.items.map((item) => (
                  <YesNoQuestionCard
                    key={item.id}
                    item={item}
                    value={draft.answers[item.id] || ''}
                    note={draft.notes[item.id]}
                    error={missingItemIds.includes(item.id)}
                    onChange={handleAnswerChange}
                    onNoteChange={handleNoteChange}
                  />
                ))}
              </div>
            </Card>
          );
        })}

        <Card className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 bg-navy-50 text-navy-700 rounded-xl">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Catatan Tambahan (Opsional)
              </h2>
              <p className="text-xs text-slate-500">
                Tambahkan catatan umum, temuan lapangan, atau rekomendasi jika diperlukan.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="instrumen5-general-note"
              className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5"
            >
              Catatan Umum Supervisor (Opsional)
            </label>
            <textarea
              id="instrumen5-general-note"
              rows={3}
              value={draft.generalNote || ''}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  generalNote: e.target.value,
                }))
              }
              placeholder="Tuliskan catatan tambahan atau temuan sarana prasarana (opsional)..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-600/25 focus:border-navy-700"
            />
          </div>
        </Card>

        {validationError && <AlertBanner variant="error">{validationError}</AlertBanner>}

        <Card className="no-print flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-600">
            Pastikan seluruh identitas dan 25 butir pemeriksaan telah terjawab sebelum mengirim.
          </div>
          <Button
            variant="secondary"
            size="lg"
            icon={Send}
            onClick={handleOpenReview}
            className="shrink-0"
          >
            {isEditMode ? 'Simpan Perubahan Supervisi' : 'Kirim Hasil Supervisi'}
          </Button>
        </Card>
      </main>

      <ReviewSummaryModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirmSubmit={handleConfirmSubmit}
        isSubmitting={isSubmitting}
        submitError={submitError}
        title={
          isEditMode
            ? 'Ringkasan Perubahan Sebelum Disimpan'
            : 'Ringkasan Pemenuhan Sebelum Dikirim'
        }
        subtitle={INSTRUMEN_5_META.title}
        confirmLabel={isEditMode ? 'Konfirmasi & Simpan Perubahan' : 'Konfirmasi & Simpan'}
        identity={draft.identity}
        stats={[
          {
            label: 'Butir Terpenuhi (Ya)',
            value: `${summary.overall.ya} / ${summary.overall.jumlahButir}`,
            sublabel: `${summary.overall.terjawab} butir telah diperiksa`,
            icon: CheckCircle2,
            tone: 'emerald',
          },
          {
            label: 'Butir Tidak Terpenuhi',
            value: String(summary.overall.tidak),
            sublabel: 'Perlu perhatian / tindak lanjut',
            icon: XCircle,
            tone: 'amber',
          },
          {
            label: 'Persentase Pemenuhan',
            value: formatPercent(summary.overall.persentaseYa),
            sublabel: 'Dihitung dari butir terjawab',
            icon: PieChart,
            tone: 'navy',
          },
        ]}
        tableHeaders={[
          { label: 'Bagian', align: 'left' },
          { label: 'Nama Bagian', align: 'left' },
          { label: 'Butir', align: 'center' },
          { label: 'Ya', align: 'center' },
          { label: 'Tidak', align: 'center' },
          { label: '% Ya', align: 'right' },
        ]}
        tableRows={[
          ...summary.sections.map((sec) => ({
            key: sec.code,
            cells: [
              sec.code,
              sec.title,
              sec.jumlahButir,
              sec.ya,
              sec.tidak,
              formatPercent(sec.persentaseYa),
            ],
          })),
          {
            key: 'total',
            isTotal: true,
            cells: [
              'Total',
              'Seluruh bagian',
              summary.overall.jumlahButir,
              summary.overall.ya,
              summary.overall.tidak,
              formatPercent(summary.overall.persentaseYa),
            ],
          },
        ]}
        extraNotes={[{ label: 'Catatan Umum Supervisor', value: draft.generalNote }]}
      />

      <SuccessModal
        isOpen={Boolean(successData)}
        onClose={() => setSuccessData(null)}
        onResetNew={handleResetAll}
        isEditMode={Boolean(successData?.isEditMode)}
        instrumentTitle={INSTRUMEN_5_META.title}
        highlights={
          successData
            ? [
                { label: 'Butir Terjawab', value: successData.terjawab },
                { label: 'Persentase Ya', value: successData.persentaseYa },
                { label: 'Jumlah Ya', value: successData.ya },
                { label: 'Jumlah Tidak', value: successData.tidak },
              ]
            : []
        }
      />
    </div>
  );
}
