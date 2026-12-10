/** Upload interval required by API.md: one measurement per source every 300 s. */
export const INTERVAL_MS = 5 * 60_000;

/**
 * Milliseconds until the next upload: the next full 5 minutes plus a fixed offset per instance.
 * The offset spreads the uploads of all participants, so the server does not get them all at the same second.
 * Slots that would follow the previous upload too closely are skipped.
 *
 * @param now current time in ms
 * @param offsetMs offset after the full 5 minutes (0 to under {@link INTERVAL_MS})
 * @param lastStart start of the previous upload in ms; with it the next one follows at least 5 minutes later
 */
export function msUntilNextUpload(now: number, offsetMs: number, lastStart?: number): number {
    const next = Math.floor(now / INTERVAL_MS) * INTERVAL_MS + offsetMs;
    const ms = next > now ? next - now : next + INTERVAL_MS - now;
    // API.md asks for one measurement per 5 minutes and source. The first upload after a start is not
    // aligned to the slots, so without this the next slot could follow seconds later.
    const minMs = lastStart === undefined ? INTERVAL_MS / 2 : INTERVAL_MS - (now - lastStart);
    return ms < minMs ? ms + INTERVAL_MS : ms;
}
