import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon } from '../../../components/icons/AppIcon';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { PageTransition } from '../../../components/animations/PageTransition';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    playHapticFeedback();
    navigate('/dashboard');
  };

  const handleGoBack = () => {
    playHapticFeedback();
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-8 max-w-md mx-auto">
        {/* Warning Icon Badge */}
        <div className="w-20 h-20 rounded-3xl bg-amber-50 border-2 border-amber-200 shadow-md flex items-center justify-center text-[#F58220] mb-6 animate-pulse">
          <AppIcon name="AlertTriangle" size={40} />
        </div>

        {/* Status & Title */}
        <span className="text-xs font-bold uppercase tracking-widest text-[#F58220] bg-amber-100/60 px-3 py-1 rounded-full mb-3">
          Error 404 — Route Not Found
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A46] mb-2">
          Page Not Found
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mb-8 leading-relaxed">
          The page or road report route you are looking for may have moved, been renamed, or does not exist in the RoadGuard network.
        </p>

        {/* Primary Action Buttons */}
        <div className="w-full space-y-2.5">
          <button
            type="button"
            onClick={handleGoHome}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#102A46] text-white hover:bg-[#102A46]/90 active:scale-95 shadow-md transition-all flex items-center justify-center gap-2 focus-ring"
          >
            <AppIcon name="Home" size={16} />
            <span>Go to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={handleGoBack}
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2 focus-ring"
          >
            <AppIcon name="ArrowLeft" size={16} />
            <span>Go Back</span>
          </button>
        </div>

        {/* Quick Navigation Help */}
        <div className="mt-8 pt-6 border-t border-slate-200 w-full text-left">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Quick Navigation
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/risk-map');
              }}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-left flex items-center gap-2"
            >
              <AppIcon name="Map" size={14} className="text-[#102A46]" />
              <span>Live Road Map</span>
            </button>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/report-hazard');
              }}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-left flex items-center gap-2"
            >
              <AppIcon name="PlusCircle" size={14} className="text-[#F58220]" />
              <span>Report Hazard</span>
            </button>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/my-reports');
              }}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-left flex items-center gap-2"
            >
              <AppIcon name="FileText" size={14} className="text-blue-600" />
              <span>My Reports</span>
            </button>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/profile');
              }}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-left flex items-center gap-2"
            >
              <AppIcon name="User" size={14} className="text-emerald-600" />
              <span>Citizen Profile</span>
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
