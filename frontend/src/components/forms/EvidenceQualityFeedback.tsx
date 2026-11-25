import React from 'react';
import { AppIcon } from '../icons/AppIcon';
import { EvidenceQualityReport } from '../../services/evidenceQuality/evidenceQualityService';

interface EvidenceQualityFeedbackProps {
  quality: EvidenceQualityReport | null;
  isAnalyzing: boolean;
}

export const EvidenceQualityFeedback: React.FC<EvidenceQualityFeedbackProps> = ({
  quality,
  isAnalyzing,
}) => {
  if (isAnalyzing) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-2.5 text-xs text-slate-600 animate-pulse">
        <span className="w-3.5 h-3.5 border-2 border-[#102A46]/20 border-t-[#102A46] rounded-full animate-spin" />
        <span>Assessing evidence quality & clarity...</span>
      </div>
    );
  }

  if (!quality) return null;

  const isOk = quality.status === 'excellent' || quality.status === 'good';

  return (
    <div
      className={`p-3.5 rounded-2xl border text-xs space-y-1.5 transition-all animate-fade-in ${
        isOk
          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
          : 'bg-amber-50/80 border-amber-200 text-amber-900'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AppIcon
            name={isOk ? 'CheckCircle2' : 'AlertCircle'}
            size={16}
            className={isOk ? 'text-emerald-600' : 'text-amber-600'}
          />
          <span className="font-bold">
            {isOk ? 'Clear Evidence Quality' : 'Advisory: Evidence Clarity'}
          </span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
            isOk ? 'bg-emerald-200/80 text-emerald-900' : 'bg-amber-200/80 text-amber-900'
          }`}
        >
          Score: {quality.score}/100
        </span>
      </div>

      <div className="text-[11px] space-y-0.5 text-slate-700 pl-6">
        {quality.recommendations.map((rec, idx) => (
          <p key={idx}>{rec}</p>
        ))}
      </div>
    </div>
  );
};
