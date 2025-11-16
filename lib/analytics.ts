export type AnalyticsEvent =
  | { name: 'plan_saved'; sessionId: string }
  | { name: 'set_completed'; sessionId: string; exerciseId: string; setIndex: number }
  | { name: 'review_opened' };

export function logEvent(e: AnalyticsEvent) {
  // Minimal client-side analytics stub
  // In production, send to your analytics endpoint
  // eslint-disable-next-line no-console
  console.log('[analytics]', e);
}

