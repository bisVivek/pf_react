import { Component } from 'react';
import { markWorldReady } from './journey';

/* If WebGL fails at runtime (context creation, driver issues), show the flat fallback instead. */
export default class CanvasBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    markWorldReady();
    if (import.meta.env.DEV) console.warn('3D world unavailable, showing fallback.', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
