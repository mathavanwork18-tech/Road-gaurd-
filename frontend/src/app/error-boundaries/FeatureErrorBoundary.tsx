import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorLogger } from '../errors/ErrorLogger';
import { AppError } from '../errors/AppError';
import { AppIcon } from '../../components/icons/AppIcon';
import { playHapticFeedback } from '../../components/animations/animationConfig';

interface Props {
  children: ReactNode;
  featureName: string;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: AppError | null;
}

export class FeatureErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error: AppError.fromUnknown(error),
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    ErrorLogger.log(error, {
      component: `FeatureErrorBoundary:${this.props.featureName}`,
      severity: 'warn',
    });
  }

  private handleRetry = () => {
    playHapticFeedback();
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-center my-3 space-y-2">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <AppIcon name="AlertTriangle" size={20} />
          </div>
          <h4 className="text-xs font-bold text-slate-900">
            {this.props.featureName} Unavailable
          </h4>
          <p className="text-[11px] text-slate-600 max-w-sm mx-auto leading-relaxed">
            {this.props.fallbackMessage ||
              this.state.error?.userMessage ||
              'This component encountered a temporary display issue.'}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#102A46] text-white hover:bg-[#102A46]/90 active:scale-95 shadow-sm inline-flex items-center gap-1.5 focus-ring"
          >
            <AppIcon name="RotateCcw" size={12} />
            <span>Retry Component</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
