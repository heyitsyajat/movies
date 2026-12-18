import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "An unexpected error occurred while rendering this page.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("App ErrorBoundary caught error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] px-6 text-white">
        <div
          role="alert"
          className="w-full max-w-md rounded-3xl border border-white/15 bg-white/[0.04] p-7 text-center shadow-2xl"
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
            <AlertTriangle className="h-6 w-6 text-[#8ed82c]" />
          </span>
          <h1 className="mt-4 text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-white/65">{this.state.message}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90"
            >
              <RefreshCw className="h-4 w-4" />
              Reload app
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.hash = "#/";
                this.setState({ hasError: false, message: "" });
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Home className="h-4 w-4" />
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }
}
