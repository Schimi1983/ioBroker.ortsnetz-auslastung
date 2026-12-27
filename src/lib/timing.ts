/** Upload interval required by API.md: one measurement per source every 300 s. */
export const INTERVAL_MS = 5 * 60_000;

/**
 * The server deletes a location with its site data after 72 h without measurements
 * (https://www.ortsnetz-auslastung.de/methodik) and does not tell the client.
 */
const SITE_DATA_INTERVAL_MS = 24 * 60 * 60_000;

/**
 * Whether the site data has to go with the next measurement: after a start, once a day and so also after a long outage.
 *
 * @param now current time in ms
 * @param lastSent time of the last accepted measurement with site data in ms, 0 when there is none
 */
export function siteDataDue(now: number, lastSent: number): boolean {
    // A clock set back must not keep the site data from being sent.
    return now < lastSent || now - lastSent >= SITE_DATA_INTERVAL_MS;
}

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
