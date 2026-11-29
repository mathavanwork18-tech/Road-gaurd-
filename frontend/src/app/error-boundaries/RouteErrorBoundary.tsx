import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorLogger } from '../errors/ErrorLogger';
import { AppError } from '../errors/AppError';
import { ErrorPage } from '../../components/feedback/ErrorPage';

interface Props {
  children: ReactNode;
  routeName?: string;
}

interface State {
  hasError: boolean;
  error: AppError | null;
}

export class RouteErrorBoundary extends Component<Props, State> {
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
      component: `RouteErrorBoundary:${this.props.routeName || 'unknown'}`,
      severity: 'error',
    });
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="py-6 px-4">
          <ErrorPage
            title="Screen Loading Notice"
            message={
              this.state.error?.userMessage ||
              'This screen encountered a loading problem. You can retry or navigate to another section using the bottom bar.'
            }
            onRetry={this.handleRetry}
            onGoHome={() => (window.location.href = '/dashboard')}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
