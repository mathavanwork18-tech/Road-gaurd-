import React from 'react';
import { roadIntelligenceService } from '../../services/roadIntelligence/roadIntelligenceService';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

export const RoadIntelligenceSection: React.FC = () => {
  const summary = roadIntelligenceService.getIntelligenceSummary();

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
            <AppIcon name="Flame" size={20} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#17212B]">
              Road Intelligence & Accident Risk Hotspots
            </h2>
            <p className="text-xs text-[#667085]">
              Documented clustering of recurring road hazards and unresolved road risk corridors
            </p>
          </div>
        </div>

        <span className="text-[11px] font-bold px-3 py-1 bg-[#102A46]/5 text-[#102A46] rounded-xl self-start sm:self-auto">
          {summary.hotspots.length} Active Hotspot Clusters Detected
        </span>
      </div>

      {/* Grid of Key Intelligence Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
          <p className="text-[11px] text-slate-500 font-semibold uppercase">Total Hazards Logged</p>
          <p className="text-xl font-extrabold text-[#102A46] mt-1">{summary.totalHazards}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Publicly verified: {summary.verifiedHazards}</p>
        </div>

        <div className="p-3.5 bg-amber-50/60 border border-amber-200/80 rounded-2xl">
          <p className="text-[11px] text-amber-800 font-semibold uppercase">Unresolved Road Risks</p>
          <p className="text-xl font-extrabold text-amber-900 mt-1">{summary.unresolvedHazards}</p>
          <p className="text-[10px] text-amber-700 mt-0.5">Pending civic remediation</p>
        </div>

        <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl">
          <p className="text-[11px] text-emerald-800 font-semibold uppercase">Remediated & Resolved</p>
          <p className="text-xl font-extrabold text-emerald-900 mt-1">{summary.resolvedHazards}</p>
          <p className="text-[10px] text-emerald-700 mt-0.5">Avg turnaround: {summary.resolutionTimeAverageHours}h</p>
        </div>

        <div className="p-3.5 bg-rose-50/60 border border-rose-200/80 rounded-2xl">
          <p className="text-[11px] text-rose-800 font-semibold uppercase">Recurring Hazard Corridors</p>
          <p className="text-xl font-extrabold text-rose-900 mt-1">{summary.repeatedHazardLocations}</p>
          <p className="text-[10px] text-rose-700 mt-0.5">Multiple reports in ≤400m</p>
        </div>
      </div>

      {/* Hotspots Breakdown */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          High-Risk Geographic Segments
        </h3>

        {summary.hotspots.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {summary.hotspots.map((hs) => (
              <div
                key={hs.id}
                className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2 hover:border-[#102A46]/30 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#102A46] truncate">{hs.locationName}</p>
                    <p className="text-[11px] text-slate-500">
                      Coordinates: {hs.latitude.toFixed(4)}° N, {hs.longitude.toFixed(4)}° E
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${
                      hs.riskLevel === 'High Concern'
                        ? 'bg-rose-100 text-rose-800'
                        : hs.riskLevel === 'Moderate Concern'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {hs.riskLevel}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                  <span>
                    Report count: <strong>{hs.hazardCount}</strong> (Unresolved: {hs.unresolvedCount})
                  </span>
                  <span className="font-semibold text-[#102A46]">Risk Score: {hs.riskScore}/100</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-500 text-center">
            Insufficient data to determine spatial risk clusters.
          </div>
        )}
      </div>
    </div>
  );
};
