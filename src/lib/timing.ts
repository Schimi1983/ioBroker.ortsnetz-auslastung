/** Upload interval required by API.md: one measurement per source every 300 s. */
export const INTERVAL_MS = 5 * 60_000;

/**
 * Milliseconds until the next upload: the next full 5 minutes plus a fixed offset per instance.
 * The offset spreads the uploads of all participants, so the server does not get them all at the same second.
 *
 * @param now current time in ms
 * @param offsetMs offset after the full 5 minutes (0 to under {@link INTERVAL_MS})
 */
export function msUntilNextUpload(now: number, offsetMs: number): number {
    const next = Math.floor(now / INTERVAL_MS) * INTERVAL_MS + offsetMs;
    return next > now ? next - now : next + INTERVAL_MS - now;
}
