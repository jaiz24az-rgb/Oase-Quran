import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, ArrowLeft, Trash2 } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  onBack?: () => void;
  backLabel?: string;
  resetStorageKeys?: string[];
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan tak terduga.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Module ErrorBoundary caught error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  private handleResetAndRetry = () => {
    const keys = this.props.resetStorageKeys || [];
    try {
      for (const key of keys) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore storage errors
    }
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      const {
        fallbackTitle = 'Halaman Mengalami Kendala',
        fallbackDescription = 'Terjadi gangguan saat memuat modul ini. Silakan muat ulang tampilan atau kembali ke halaman sebelumnya.',
        onBack,
        backLabel = 'Kembali',
        resetStorageKeys,
      } = this.props;

      return (
        <div className="max-w-xl mx-auto my-8 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-900/60 shadow-lg text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {fallbackTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {fallbackDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Muat Ulang Modul</span>
            </button>

            {resetStorageKeys && resetStorageKeys.length > 0 && (
              <button
                type="button"
                onClick={this.handleResetAndRetry}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Pulihkan Data Modul</span>
              </button>
            )}

            {onBack && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  onBack();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{backLabel}</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
