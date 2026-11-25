import React, { useRef, useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { playHapticFeedback } from '../animations/animationConfig';

interface FileUploaderProps {
  label?: string;
  onFileSelect: (file: File | null, previewUrl: string | null) => void;
  accept?: string;
  hint?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileSelect,
  accept = 'image/*,video/*',
  hint,
}) => {
  const { t } = useLanguage();
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      playHapticFeedback();
      setFileName(file.name);
      setIsUploading(true);
      setUploadProgress(15);

      // Smooth upload progress feedback
      let cur = 15;
      const timer = setInterval(() => {
        cur += 25;
        if (cur >= 100) {
          clearInterval(timer);
          setUploadProgress(100);
          setTimeout(() => {
            setIsUploading(false);
            const url = URL.createObjectURL(file);
            setPreview(url);
            onFileSelect(file, url);
          }, 180);
        } else {
          setUploadProgress(cur);
        }
      }, 70);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticFeedback();
    setPreview(null);
    setFileName(null);
    setIsUploading(false);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onFileSelect(null, null);
  };

  return (
    <div
      onClick={() => fileInputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInputRef.current?.click();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={t.common.tap_to_upload}
      className="relative flex flex-col items-center justify-center border-2 border-dashed border-[#CBD5E1] hover:border-[#102A46] focus-ring rounded-2xl p-6 transition-all duration-150 bg-white cursor-pointer group active:scale-[0.99]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {isUploading ? (
        <div className="w-full max-w-xs flex flex-col items-center py-4">
          <div className="w-10 h-10 rounded-full bg-[#102A46]/10 text-[#102A46] flex items-center justify-center mb-3 animate-spin">
            <AppIcon name="Loader2" size={22} />
          </div>
          <span className="text-xs font-semibold text-slate-700 mb-2">
            Processing & Encrypting Evidence... ({uploadProgress}%)
          </span>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#102A46] transition-all duration-100 rounded-full"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      ) : preview ? (
        <div className="relative w-full max-h-56 rounded-xl overflow-hidden flex items-center justify-center bg-black/5 animate-scale-up">
          <img src={preview} alt="Upload preview" className="max-h-56 object-contain rounded-xl" />
          <button
            onClick={handleRemove}
            type="button"
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-black text-white transition-all active:scale-90"
            title={t.common.remove_media}
            aria-label={t.common.remove_media}
          >
            <AppIcon name="X" size={16} />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] text-[#102A46] flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-[#102A46] group-hover:text-white transition-all shadow-sm">
            <AppIcon name="UploadCloud" size={24} className="animate-float-subtle" />
          </div>
          <span className="text-sm font-semibold text-[#17212B]">
            {t.common.tap_to_upload}
          </span>
          <span className="text-xs text-[#667085] mt-1">{hint || t.reports.upload_hint_violation}</span>
        </div>
      )}

      {fileName && !isUploading && (
        <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-700 mt-2 truncate max-w-full">
          <AppIcon name="CheckCircle2" size={13} />
          <span className="truncate">{fileName}</span>
        </div>
      )}
    </div>
  );
};
