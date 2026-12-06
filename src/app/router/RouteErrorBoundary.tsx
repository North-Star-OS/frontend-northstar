import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application rendering error", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
          <div className="space-y-4">
            <h1 className="font-display text-[22px] font-semibold leading-[1.35] tracking-tight text-ink">Something went wrong</h1>
            <p className="text-sm leading-6 text-muted">The page could not be displayed. Try loading it again.</p>
            <button type="button" onClick={() => window.location.reload()} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand/90">Reload page</button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
