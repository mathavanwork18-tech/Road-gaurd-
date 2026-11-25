import React from 'react';
import * as Icons from 'lucide-react';
import { ICON_CONFIG } from './iconConfig';

export interface AppIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: keyof typeof ICON_CONFIG.sizes | number;
  color?: string;
  className?: string;
  strokeWidth?: number;
}

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 'md',
  color,
  className = '',
  strokeWidth = ICON_CONFIG.defaultStrokeWidth,
  ...props
}) => {
  const IconComponent = (Icons as unknown as Record<string, React.ComponentType<any>>)[name] || Icons.HelpCircle;
  const numericSize = typeof size === 'number' ? size : ICON_CONFIG.sizes[size] || 20;

  return (
    <IconComponent
      size={numericSize}
      color={color}
      strokeWidth={strokeWidth}
      className={`inline-block shrink-0 transition-colors duration-150 ${className}`}
      {...props}
    />
  );
};
