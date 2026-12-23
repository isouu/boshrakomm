import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  scope?: 'app' | 'page';
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[BOSHRAKOM ErrorBoundary]', error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      if (this.props.scope === 'app') {
        window.location.assign('/');
      } else {
        window.history.pushState(null, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isFullApp = this.props.scope === 'app';

    return (
      <div
        dir="rtl"
        role="alert"
        className={`flex items-center justify-center bg-white px-4 ${
          isFullApp ? 'min-h-screen py-16' : 'min-h-[55vh] py-12'
        }`}
      >
        <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-7 text-center shadow-sm sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#F0DFE3] bg-[#FDF7F8] text-[#8F3D4B]">
            <AlertTriangle className="h-7 w-7" strokeWidth={1.7} />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-[#29182B] sm:text-2xl">
            حدث خطأ غير متوقع
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#595456] sm:text-[15px]">
            نعتذر عن هذا العطل المؤقت. لم تُفقد بيانات سلتك أو مفضلتك — يمكنك إعادة المحاولة أو
            العودة إلى الصفحة الرئيسية.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#29182B] px-5 text-sm font-semibold text-white hover:bg-[#3C253F]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>إعادة المحاولة</span>
            </button>

            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#29182B] hover:border-[#C5A059]"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>الرئيسية</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
