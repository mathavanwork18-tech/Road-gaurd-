import React from 'react';
import { PrimaryButton, PrimaryButtonProps } from './PrimaryButton';

export const SubmitButton: React.FC<PrimaryButtonProps> = (props) => {
  return <PrimaryButton type="submit" variant="navy" className="w-full py-3.5 text-base font-semibold" {...props} />;
};
