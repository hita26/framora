import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="not-found-page">
          <div className="not-found-card">
            <span className="eyebrow">
              <i /> STUDIO RECOVERY
            </span>
            <h1>
              SOMETHING WENT <em>OFF-FRAME.</em>
            </h1>
            <p>An unexpected display error occurred. Reload the studio view to continue.</p>
            <button
              type="button"
              className="round-link primary"
              onClick={() => window.location.reload()}
            >
              RELOAD STUDIO
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
