import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  /** Render prop: what to show instead of `children` once something below has thrown. */
  fallback: (error: unknown, reset: () => void) => ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: unknown;
  hasError: boolean;
}

/**
 * Catches errors thrown while rendering its children, including a rejected promise read
 * with `use()`. It's the `catchError` / `@else` branch of the async pipe.
 *
 * This is the ONE thing that still requires a class component in React 19: there is no hook
 * for `getDerivedStateFromError` / `componentDidCatch`.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, hasError: false };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error, hasError: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('ErrorBoundary caught', error, info.componentStack);
  }

  reset = () => this.setState({ error: null, hasError: false });

  render() {
    if (this.state.hasError) return this.props.fallback(this.state.error, this.reset);
    return this.props.children;
  }
}
