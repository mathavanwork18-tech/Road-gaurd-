import React from 'react';
import * as Icons from 'lucide-react';

export type IconName = keyof typeof Icons;

export const ICON_CONFIG = {
  defaultSize: 20,
  defaultStrokeWidth: 2,
  sizes: {
    xs: 14,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  colors: {
    navy: '#102A46',
    green: '#078A32',
    orange: '#F58220',
    muted: '#667085',
    danger: '#D92D20',
    white: '#FFFFFF',
  }
} as const;
