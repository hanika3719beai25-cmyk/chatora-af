import { Component } from 'react';

// Catches render errors so a bug in one component never blanks the whole app.
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ChatoraAF error boundary:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="error-fallback" role="alert">
        <h1>😵 Something went wrong</h1>
        <p>Please refresh the page. Your cart is safely saved.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}
