import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorLogger } from '../errors/ErrorLogger';
import { AppError } from '../errors/AppError';
import { ErrorPage } from '../../components/feedback/ErrorPage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: AppError | null;
}

export class GlobalErrorBoundary extends Component<Props, State> {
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
      component: 'GlobalErrorBoundary',
      severity: 'fatal',
    });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
          <ErrorPage
            title="Application Recovery Shield"
            message={
              this.state.error?.userMessage ||
              'A critical application display error was caught and isolated. Your stored reports and drafts are secure.'
            }
            onRetry={this.handleReset}
            onGoHome={() => (window.location.href = '/dashboard')}
            isFatal={true}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
