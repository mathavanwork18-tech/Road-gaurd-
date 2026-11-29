import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormField } from '../../../components/forms/FormField';
import { FileUploader } from '../../../components/forms/FileUploader';
import { LocationPicker } from '../../../components/forms/LocationPicker';
import { SubmitButton } from '../../../components/buttons/SubmitButton';
import { SuccessMessage } from '../../../components/feedback/SuccessMessage';
import { AppIcon } from '../../../components/icons/AppIcon';
import { VIOLATION_CATEGORIES } from '../../../constants/categories';
import { reportService } from '../../../services/reportService';
import { notificationService } from '../../../services/notificationService';
import { draftService } from '../../../services/drafts/draftService';
import { evidenceQualityService, EvidenceQualityReport } from '../../../services/evidenceQuality/evidenceQualityService';
import { EvidenceQualityFeedback } from '../../../components/forms/EvidenceQualityFeedback';
import { useLanguage } from '../../../localization/LanguageContext';
import { useToast } from '../../../components/feedback/ToastContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { ViolationCategory } from '../../../types';

export const ReportViolationPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, translateCategory } = useLanguage();
  const toast = useToast();

  const [category, setCategory] = useState<ViolationCategory>('Signal jumping');
  const [evidenceUrl, setEvidenceUrl] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | undefined>();
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Draft state
  const [hasDraftRestored, setHasDraftRestored] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);

  // Evidence quality
  const [qualityReport, setQualityReport] = useState<EvidenceQualityReport | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);

  // Restore draft on mount
  useEffect(() => {
    const draft = draftService.getDraft('violation');
    if (draft && (draft.location || draft.description || draft.evidenceUrl)) {
      if (draft.category) setCategory(draft.category as ViolationCategory);
      if (draft.location) setLocation(draft.location);
      if (draft.coordinates) setCoordinates(draft.coordinates);
      if (draft.description) setDescription(draft.description);
      if (draft.evidenceUrl) setEvidenceUrl(draft.evidenceUrl);
      setHasDraftRestored(true);
      setDraftSavedAt(draft.updatedAt);
    }
  }, []);

  // Autosave draft when user inputs
  useEffect(() => {
    if (!location && !description && !evidenceUrl) return;

    const timer = setTimeout(() => {
      const saved = draftService.saveDraft({
        id: 'draft-violation',
        type: 'violation',
        category,
        location,
        coordinates,
        description,
        evidenceUrl: evidenceUrl || undefined,
      });
      setDraftSavedAt(saved.updatedAt);
    }, 1200);

    return () => clearTimeout(timer);
  }, [category, location, coordinates, description, evidenceUrl]);

  const handleFileSelected = async (file: File) => {
    setIsAnalyzingImage(true);
    const analysis = await evidenceQualityService.analyzeImage(file);
    setIsAnalyzingImage(false);
    setQualityReport(analysis);
  };

  const handleClearDraft = () => {
    playHapticFeedback();
    draftService.deleteDraft('violation');
    setLocation('');
    setDescription('');
    setEvidenceUrl(null);
    setQualityReport(null);
    setHasDraftRestored(false);
    setDraftSavedAt(null);
    toast.info('Draft discarded', 'Form Reset');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setErrorMessage(t.reports.location_required);
      toast.error(t.reports.location_required, 'Validation Error');
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    playHapticFeedback();

    const idempotencyKey = `viol-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    setTimeout(() => {
      const newReport = reportService.createReport({
        type: 'violation',
        category,
        description: description || `${t.categories[category] || category}`,
        location,
        coordinates,
        evidenceUrl:
          evidenceUrl ||
          'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
        evidenceType: 'image',
        severity: 'High',
      }, idempotencyKey);

      // Clear draft on successful submission
      draftService.deleteDraft('violation');

      notificationService.addNotification({
        title: 'Violation Report Registered',
        message: `Your report ${newReport.id} (${translateCategory(
          category
        )}) has been submitted for police verification.`,
        type: 'new_report',
        reportId: newReport.id,
      });

      setIsSubmitting(false);
      setSubmittedId(newReport.id);
      toast.success(
        `${t.reports.success_message_prefix} ${newReport.id}`,
        t.reports.success_title
      );
    }, 500);
  };

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <button
            onClick={() => {
              playHapticFeedback();
              navigate(-1);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085] hover:text-[#102A46] active:scale-95 transition-all mb-2 focus-ring p-1 rounded-lg"
          >
            <AppIcon name="ArrowLeft" size={14} />
            <span>{t.common.back}</span>
          </button>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#17212B]">
              {t.reports.title_violation}
            </h1>
            {draftSavedAt && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl flex items-center gap-1">
                  <AppIcon name="Save" size={12} className="text-emerald-600" />
                  Draft Saved
                </span>
                <button
                  type="button"
                  onClick={handleClearDraft}
                  className="text-[11px] text-slate-500 hover:text-rose-600 underline"
                >
                  Discard
                </button>
              </div>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#667085] mt-1">
            {t.reports.title_violation}
          </p>
        </div>

        {hasDraftRestored && (
          <div className="p-3 bg-sky-50 border border-sky-200 rounded-2xl flex items-center justify-between text-xs text-sky-900 animate-fade-in">
            <div className="flex items-center gap-2">
              <AppIcon name="RotateCcw" size={14} className="text-sky-600 shrink-0" />
              <span>Restored your previously unsaved violation draft.</span>
            </div>
            <button
              type="button"
              onClick={() => setHasDraftRestored(false)}
              className="text-sky-700 font-bold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {submittedId ? (
          <SuccessMessage
            title={t.reports.success_title}
            message={`${t.reports.success_message_prefix} ${submittedId}`}
            onDismiss={() => {
              setSubmittedId(null);
              setCategory('Signal jumping');
              setLocation('');
              setDescription('');
              setEvidenceUrl(null);
              setQualityReport(null);
            }}
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Safety Advisory Banner */}
            <div className="flex items-start gap-2.5 p-3.5 bg-amber-500/10 border border-amber-300/80 rounded-2xl text-amber-950 text-xs leading-relaxed">
              <AppIcon name="AlertTriangle" size={18} className="text-[#F58220] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Safety First: </span>
                Never capture photos while driving. Do not chase, confront, or approach dangerous traffic situations.
              </div>
            </div>

            {/* Category selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#17212B] uppercase tracking-wider">
                {t.reports.select_category}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {VIOLATION_CATEGORIES.map((catObj) => (
                  <button
                    key={catObj.id}
                    type="button"
                    onClick={() => {
                      playHapticFeedback();
                      setCategory(catObj.id);
                    }}
                    className={`p-3 rounded-2xl border text-left text-xs font-semibold transition-all relative flex flex-col justify-between h-20 active:scale-95 focus-ring ${
                      category === catObj.id
                        ? 'border-[#102A46] bg-slate-100/80 text-[#102A46] shadow-sm'
                        : 'border-[#CBD5E1] bg-white text-[#344054] hover:bg-slate-50'
                    }`}
                  >
                    <span>{translateCategory(catObj.id)}</span>
                    {category === catObj.id && (
                      <AppIcon
                        name="CheckCircle2"
                        size={16}
                        className="self-end text-[#078A32] animate-scale-check"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Evidence Uploader with Quality Check */}
            <div className="space-y-2">
              <FormField
                label={t.reports.upload_evidence}
                required
              >
                <FileUploader
                  onFileSelect={(file, previewUrl) => {
                    setEvidenceUrl(previewUrl);
                    if (file) handleFileSelected(file);
                  }}
                  accept="image/*,video/*"
                />
              </FormField>
              <EvidenceQualityFeedback
                quality={qualityReport}
                isAnalyzing={isAnalyzingImage}
              />
            </div>

            {/* Location with Real GPS and Map Pinning */}
            <FormField
              label={t.reports.location_label}
              required
            >
              <LocationPicker
                value={location}
                onChange={(loc, coords) => {
                  setLocation(loc);
                  if (coords) setCoordinates(coords);
                  if (errorMessage) setErrorMessage(null);
                }}
                error={errorMessage || undefined}
              />
            </FormField>

            {/* Description */}
            <FormField label={t.reports.description_label}>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.reports.description_placeholder}
                rows={3}
                className="w-full p-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 focus:border-[#102A46] transition-all"
              />
            </FormField>

            {/* Privacy Shield Notice */}
            <div className="p-3.5 rounded-2xl bg-[#078A32]/10 border border-[#078A32]/20 flex items-center gap-3">
              <AppIcon name="ShieldCheck" size={20} className="text-[#078A32] shrink-0" />
              <p className="text-xs text-[#078A32] font-semibold leading-relaxed">
                {t.reports.privacy_shield_note}
              </p>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  playHapticFeedback();
                  navigate(-1);
                }}
                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all active:scale-95 focus-ring"
              >
                {t.common.cancel}
              </button>
              <SubmitButton label={t.common.submit} isLoading={isSubmitting} />
            </div>
          </form>
        )}
      </div>
    </PageTransition>
  );
};
