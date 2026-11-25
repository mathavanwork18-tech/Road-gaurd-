import React, { useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { hazardAlertService, AlertPreferences } from '../../services/hazardAlerts/hazardAlertService';
import { playHapticFeedback } from '../animations/animationConfig';
import { useToast } from '../feedback/ToastContext';

export const PrivacyAndAlertsCenter: React.FC = () => {
  const toast = useToast();
  const [prefs, setPrefs] = useState<AlertPreferences>(hazardAlertService.getPreferences());

  const handleToggleNearby = () => {
    playHapticFeedback();
    const updated = { ...prefs, enableNearbyAlerts: !prefs.enableNearbyAlerts };
    setPrefs(updated);
    hazardAlertService.savePreferences(updated);
    toast.info(
      updated.enableNearbyAlerts ? 'Nearby road hazard alerts enabled' : 'Nearby alerts paused',
      'Safety Preferences'
    );
  };

  const handleRadiusChange = (radiusKm: number) => {
    playHapticFeedback();
    const updated = { ...prefs, radiusKm };
    setPrefs(updated);
    hazardAlertService.savePreferences(updated);
  };

  const handleToggleQuietHours = () => {
    playHapticFeedback();
    const updated = { ...prefs, quietHoursEnabled: !prefs.quietHoursEnabled };
    setPrefs(updated);
    hazardAlertService.savePreferences(updated);
  };

  return (
    <div className="card-elevated p-5 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#102A46]/10 text-[#102A46] flex items-center justify-center">
          <AppIcon name="ShieldCheck" size={18} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#17212B]">
            Privacy & Road Safety Alert Preferences
          </h3>
          <p className="text-xs text-[#667085]">
            Configure nearby emergency hazard broadcasts and privacy safeguards
          </p>
        </div>
      </div>

      {/* Nearby Alert Toggle */}
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs">
        <div>
          <p className="font-bold text-slate-800">Proximity Hazard Alerts</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Notify me of verified hazards when navigating or checking maps
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleNearby}
          className={`w-11 h-6 rounded-full transition-colors relative focus-ring ${
            prefs.enableNearbyAlerts ? 'bg-[#078A32]' : 'bg-slate-300'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
              prefs.enableNearbyAlerts ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Radius Selector */}
      {prefs.enableNearbyAlerts && (
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">Proximity Detection Radius</span>
            <span className="font-extrabold text-[#F58220]">{prefs.radiusKm} Kilometers</span>
          </div>
          <div className="flex items-center gap-2">
            {[1, 3, 5, 10].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRadiusChange(r)}
                className={`flex-1 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                  prefs.radiusKm === r
                    ? 'border-[#F58220] bg-orange-50 text-[#F58220]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quiet Hours */}
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs">
        <div>
          <p className="font-bold text-slate-800">Quiet Hours (22:00 – 07:00)</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Mute non-critical alerts overnight to prevent sleep disruption
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleQuietHours}
          className={`w-11 h-6 rounded-full transition-colors relative focus-ring ${
            prefs.quietHoursEnabled ? 'bg-[#102A46]' : 'bg-slate-300'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
              prefs.quietHoursEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Citizen Privacy Guarantee */}
      <div className="p-3.5 bg-[#078A32]/5 border border-[#078A32]/20 rounded-2xl flex items-start gap-3 text-xs text-[#078A32]">
        <AppIcon name="Lock" size={16} className="shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-slate-900">Zero Silent Tracking & Privacy Protection</p>
          <p className="text-[11px] text-slate-600 mt-0.5">
            Your location is queried strictly on user action. Traffic violation evidence is encrypted and restricted to sworn police inspectors.
          </p>
        </div>
      </div>
    </div>
  );
};
