
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-slate-900 text-red-500 p-10 font-mono">
                    <h1 className="text-3xl font-bold mb-4">Application Crashed</h1>
                    <div className="bg-slate-800 p-6 rounded-xl border border-red-900/50 overflow-auto">
                        <p className="text-xl font-bold mb-2">Error provided:</p>
                        <pre className="text-sm whitespace-pre-wrap">{this.state.error?.message}</pre>
                        <pre className="text-xs text-slate-500 mt-4">{this.state.error?.stack}</pre>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500"
                    >
                        Reload Application
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
