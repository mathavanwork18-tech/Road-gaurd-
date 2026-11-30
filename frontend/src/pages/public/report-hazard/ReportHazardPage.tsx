import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormField } from '../../../components/forms/FormField';
import { FileUploader } from '../../../components/forms/FileUploader';
import { LocationPicker } from '../../../components/forms/LocationPicker';
import { SuccessMessage } from '../../../components/feedback/SuccessMessage';
import { AppIcon } from '../../../components/icons/AppIcon';
import { HAZARD_CATEGORIES } from '../../../constants/categories';
import { reportService } from '../../../services/reportService';
import { notificationService } from '../../../services/notificationService';
import { draftService } from '../../../services/drafts/draftService';
import { duplicateDetectionService, DuplicateCheckResult } from '../../../services/duplicateDetection/duplicateService';
import { evidenceQualityService, EvidenceQualityReport } from '../../../services/evidenceQuality/evidenceQualityService';
import { DuplicateReportDialog } from '../../../components/feedback/DuplicateReportDialog';
import { EvidenceQualityFeedback } from '../../../components/forms/EvidenceQualityFeedback';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { useLanguage } from '../../../localization/LanguageContext';
import { useToast } from '../../../components/feedback/ToastContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { HazardCategory, ReportItem } from '../../../types';

export const ReportHazardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, translateCategory } = useLanguage();
  const toast = useToast();

  const [category, setCategory] = useState<HazardCategory>('Potholes');
  const [evidenceUrl, setEvidenceUrl] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | undefined>();
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // Draft state
  const [hasDraftRestored, setHasDraftRestored] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);

  // Duplicate detection state
  const [duplicateCheck, setDuplicateCheck] = useState<DuplicateCheckResult | null>(null);
  const [selectedExistingReport, setSelectedExistingReport] = useState<ReportItem | null>(null);

  // Evidence quality state
  const [qualityReport, setQualityReport] = useState<EvidenceQualityReport | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);

  // Restore draft on mount
  useEffect(() => {
    const draft = draftService.getDraft('hazard');
    if (draft && (draft.location || draft.description || draft.evidenceUrl)) {
      if (draft.category) setCategory(draft.category as HazardCategory);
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
        id: 'draft-hazard',
        type: 'hazard',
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

  // Handle image upload with quality check
  const handleFileSelected = async (file: File) => {
    setIsAnalyzingImage(true);
    const analysis = await evidenceQualityService.analyzeImage(file);
    setIsAnalyzingImage(false);
    setQualityReport(analysis);
  };

  const handleClearDraft = () => {
    playHapticFeedback();
    draftService.deleteDraft('hazard');
    setLocation('');
    setDescription('');
    setEvidenceUrl(null);
    setQualityReport(null);
    setHasDraftRestored(false);
    setDraftSavedAt(null);
    toast.info('Draft discarded', 'Form Reset');
  };

  const executeSubmission = () => {
    setIsSubmitting(true);
    playHapticFeedback();

    const idempotencyKey = `hazard-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    setTimeout(() => {
      const newReport = reportService.createReport({
        type: 'hazard',
        category,
        description: description || `${translateCategory(category)}`,
        location: location || '100 Feet Road, Indiranagar, Bengaluru',
        coordinates: coordinates || { lat: 12.9784, lng: 77.6408 },
        evidenceUrl:
          evidenceUrl ||
          'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
        evidenceType: 'image',
        severity: 'High',
      }, idempotencyKey);

      // Clear draft on successful submission
      draftService.deleteDraft('hazard');

      notificationService.addNotification({
        title: 'Road Hazard Alert Dispatched',
        message: `Hazard ${newReport.id} (${translateCategory(
          category
        )}) logged. Alert dispatched to municipal & traffic safety response.`,
        type: 'hazard_alert',
        reportId: newReport.id,
      });

      setIsSubmitting(false);
      setSubmittedId(newReport.id);
      toast.success(
        `${t.reports.success_message_prefix} ${newReport.id}`,
        t.reports.hazard_success_title
      );
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!location.trim() && !coordinates) {
      playHapticFeedback();
      toast.error('Please enter a location or select one on the map.', 'Location Required');
      return;
    }

    // Run duplicate check prior to actual filing
    const check = duplicateDetectionService.checkDuplicates(category, coordinates, location);
    if (check.isPotentialDuplicate) {
      setDuplicateCheck(check);
      return;
    }

    executeSubmission();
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
              {t.reports.title_hazard}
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
            {t.reports.subtitle_hazard}
          </p>
        </div>

        {hasDraftRestored && (
          <div className="p-3 bg-sky-50 border border-sky-200 rounded-2xl flex items-center justify-between text-xs text-sky-900 animate-fade-in">
            <div className="flex items-center gap-2">
              <AppIcon name="RotateCcw" size={14} className="text-sky-600 shrink-0" />
              <span>Restored your previously unsaved hazard draft.</span>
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
            title={t.reports.hazard_success_title}
            message={`${t.reports.success_message_prefix} ${submittedId}`}
            onDismiss={() => {
              setSubmittedId(null);
              setCategory('Potholes');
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
                Do not stop in hazardous flow or step into active traffic lanes to photograph hazards. Pull over safely.
              </div>
            </div>

            {/* Category selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#17212B] uppercase tracking-wider">
                {t.reports.hazard_category_label}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {HAZARD_CATEGORIES.map((catObj) => (
                  <button
                    key={catObj.id}
                    type="button"
                    onClick={() => {
                      playHapticFeedback();
                      setCategory(catObj.id);
                    }}
                    className={`p-3 rounded-2xl border text-left text-xs font-semibold transition-all relative flex flex-col justify-between h-20 active:scale-95 focus-ring ${
                      category === catObj.id
                        ? 'border-[#F58220] bg-orange-50/40 text-[#F58220] shadow-sm'
                        : 'border-[#CBD5E1] bg-white text-[#344054] hover:bg-slate-50'
                    }`}
                  >
                    <span>{translateCategory(catObj.id)}</span>
                    {category === catObj.id && (
                      <AppIcon
                        name="CheckCircle2"
                        size={16}
                        className="self-end text-[#F58220] animate-scale-check"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Evidence Uploader & Quality Assistant */}
            <div className="space-y-2">
              <FormField
                label={t.reports.upload_evidence}
                hint="Upload a photo of the road damage. Evidence quality will be assessed automatically."
              >
                <FileUploader
                  onFileSelect={(file, previewUrl) => {
                    setEvidenceUrl(previewUrl);
                    if (file) handleFileSelected(file);
                  }}
                  accept="image/*"
                />
              </FormField>
              <EvidenceQualityFeedback
                quality={qualityReport}
                isAnalyzing={isAnalyzingImage}
              />
            </div>

            {/* Location with Real GPS and Map Picker */}
            <FormField
              label={t.reports.location_label}
              required
            >
              <LocationPicker
                value={location}
                onChange={(loc, coords) => {
                  setLocation(loc);
                  if (coords) setCoordinates(coords);
                }}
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
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-[#F58220] hover:bg-[#D97017] text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2 focus-ring disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <AppIcon name="AlertTriangle" size={16} />
                )}
                <span>{t.reports.broadcast_hazard_button}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Duplicate Dialog */}
      {duplicateCheck && (
        <DuplicateReportDialog
          matchingReports={duplicateCheck.matchingReports}
          onContinue={() => {
            setDuplicateCheck(null);
            executeSubmission();
          }}
          onCancel={() => setDuplicateCheck(null)}
          onViewReport={(rep) => setSelectedExistingReport(rep)}
        />
      )}

      {/* Modal to view existing duplicate */}
      {selectedExistingReport && (
        <ReportDetailModal
          report={selectedExistingReport}
          onClose={() => setSelectedExistingReport(null)}
        />
      )}
    </PageTransition>
  );
};
