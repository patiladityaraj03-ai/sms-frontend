import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
    // Keep a console log for developers
    // eslint-disable-next-line no-console
    console.error(error, info);
  }

  render() {
    const { error, info } = this.state;
    if (error) {
      return (
        <div style={{ padding: 20, fontFamily: 'Arial' }}>
          <h2>Something went wrong.</h2>
          <p style={{ color: 'red' }}>{String(error)}</p>
          {info && (
            <details style={{ whiteSpace: 'pre-wrap' }}>
              {info.componentStack}
            </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
