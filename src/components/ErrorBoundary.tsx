import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="rounded-xl border border-danger/60 bg-panel p-6">
        <h2 className="text-lg font-semibold text-danger">Something went wrong on this page.</h2>
        <p className="mt-2 text-sm text-muted">
          Your data is safe on this device. Try reloading. If it keeps happening, export a backup from
          Settings.
        </p>
        <pre className="mt-3 overflow-x-auto text-xs text-muted">{this.state.error.message}</pre>
        <button
          type="button"
          className="mt-4 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accentInk"
          onClick={() => this.setState({ error: null })}
        >
          Try again
        </button>
      </div>
    );
  }
}
