/**
 * Web Vitals monitoring service.
 *
 * Measures Core Web Vitals (CLS, FCP, LCP, INP, TTFB) using the web-vitals
 * library and reports them to the analytics endpoint.
 *
 * Usage: call reportWebVitals() in your root layout to start measuring.
 */

import { onCLS, onFCP, onLCP, onINP, onTTFB } from 'web-vitals'
import type { Metric } from 'web-vitals'

const VITALS_ENDPOINT = '/api/web-vitals'

/**
 * Sends a web vital metric to the analytics endpoint.
 */
function sendToAnalytics(metric: Metric) {
  fetch(VITALS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      id: metric.id,
      delta: metric.delta,
    }),
  }).catch(() => {
    // Silently fail - analytics should not break the page
  })
}

/**
 * Initializes web vitals monitoring.
 * Calls reportWebVitals() in your root layout to start measuring.
 */
export function reportWebVitals() {
  onCLS(sendToAnalytics)
  onFCP(sendToAnalytics)
  onLCP(sendToAnalytics)
  onINP(sendToAnalytics)
  onTTFB(sendToAnalytics)
}
