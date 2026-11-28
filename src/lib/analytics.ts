// Analytics stub for event tracking
export function trackEvent(name: string, payload?: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "production") {
    // Development event log
    console.debug(`[Analytics] ${name}`, payload);
  }
}
