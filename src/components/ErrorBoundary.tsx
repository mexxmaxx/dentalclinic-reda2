import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleRetry = this.handleRetry.bind(this);
    this.handleGoToDashboard = this.handleGoToDashboard.bind(this);
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught error:', error);
    console.error('[ErrorBoundary] Stack trace:', errorInfo.componentStack);
  }

  handleRetry() {
    this.setState({ hasError: false, error: null });
  }

  handleGoToDashboard() {
    window.location.hash = '#dashboard';
    this.setState({ hasError: false, error: null });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-6xl">⚠️</div>
            <h2 className="text-xl font-black text-[#141414] dark:text-[#E4E3E0]">
              حدث خطأ غير متوقع في هذه الصفحة
            </h2>
            <p className="text-sm text-[#141414]/70 dark:text-[#E4E3E0]/70 font-mono">
              {this.state.error?.message}
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={this.handleRetry}
                className="px-6 py-3 text-xs font-black border border-[#141414] dark:border-[#E4E3E0] bg-[#141414] text-[#E4E3E0] dark:bg-[#E4E3E0] dark:text-[#141414] cursor-pointer hover:opacity-80 transition-opacity"
              >
                إعادة المحاولة
              </button>
              <button
                onClick={this.handleGoToDashboard}
                className="px-6 py-3 text-xs font-black border border-[#141414] dark:border-[#E4E3E0] text-[#141414] dark:text-[#E4E3E0] cursor-pointer hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414] transition-all"
              >
                العودة للوحة التحكم
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
