import React from 'react';

interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  required,
  hint,
  error,
  children,
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-xs md:text-sm font-semibold text-[#17212B] flex items-center justify-between">
        <span>
          {label} {required && <span className="text-[#D92D20]">*</span>}
        </span>
      </label>
      {children}
      {hint && !error && <span className="text-xs text-[#667085]">{hint}</span>}
      {error && <span className="text-xs text-[#D92D20] font-medium">{error}</span>}
    </div>
  );
};
