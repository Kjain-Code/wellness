"use client";

import { Component, type ReactNode } from "react";

/** If WebGL is unavailable or a scene throws, render nothing — the CSS poster underneath stays. */
export class SceneBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== "production") console.warn("3D scene disabled:", error);
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}

/**
 * Cheap capability check. Deliberately does NOT create a probe context (that
 * costs a GPU process round-trip, ~1 s with software GL); if context creation
 * fails later, <SceneBoundary> falls back to the CSS poster.
 */
export function hasWebGL() {
  return typeof window !== "undefined" && ("WebGL2RenderingContext" in window || "WebGLRenderingContext" in window);
}
