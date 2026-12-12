/**
 * Download analytics. Off while `endpoint` is null: nothing is measured and
 * nothing leaves the browser. Set it to a URL that accepts
 * POST {"event": "download", "build": "...", "version": "...", ...} (JSON)
 * to switch it on. See src/lib/analytics.ts for exactly what is sent.
 */
export const analytics = {
  endpoint: null as string | null,
};
