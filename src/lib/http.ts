/**
 * Small HTTP client for the one POST request every 5 minutes.
 *
 * Uses node:https instead of the global fetch(): fetch loads Node's bundled undici on first use,
 * which costs a few MB of memory for the whole lifetime of the process.
 */
import * as http from 'node:http';
import * as https from 'node:https';
import type { TcpNetConnectOpts } from 'node:net';

/** Answer of the server. */
export interface HttpAnswer {
    status: number;
    text: string;
}

/** Raised when the server does not answer within the timeout. */
export class TimeoutError extends Error {
    /**
     * Creates the error.
     *
     * @param ms timeout in milliseconds
     */
    public constructor(ms: number) {
        super(`no answer within ${Math.round(ms / 1000)} s`);
        this.name = 'TimeoutError';
    }
}

/**
 * Text of a failed connection. When both the IPv4 and the IPv6 address fail, Node reports an AggregateError
 * with an empty message; its code (e.g. ECONNREFUSED) still tells the reason.
 *
 * @param e error of a request
 */
export function connectionErrorText(e: unknown): string {
    if (!(e instanceof Error)) {
        return String(e);
    }
    return e.message || (e as NodeJS.ErrnoException).code || e.name;
}

/**
 * Time for the connection to one address of the server (IPv4, IPv6). Node gives up after 250 ms by default and
 * tries the next address; without working IPv6 one lost packet then fails the whole request. The system repeats
 * a lost packet after 1 s and 3 s.
 */
const CONNECT_ATTEMPT_MS = 5_000;

/** Request options including the connection option that the types of node:http do not list. */
type RequestOptions = https.RequestOptions & Pick<TcpNetConnectOpts, 'autoSelectFamilyAttemptTimeout'>;

/** Answers are a few hundred bytes; anything far larger is cut off so a broken server cannot fill the memory. */
export const MAX_ANSWER_BYTES = 64 * 1024;

/**
 * Sends a POST request and returns status and body text.
 *
 * @param url target URL (https, or http for tests)
 * @param body request body
 * @param headers request headers
 * @param timeoutMs overall time limit for the request including the answer
 * @param stop optional signal that cancels the request, e.g. when the adapter stops
 */
export function postText(
    url: string,
    body: string,
    headers: Record<string, string>,
    timeoutMs: number,
    stop?: AbortSignal,
): Promise<HttpAnswer> {
    const client = url.startsWith('http:') ? http : https;
    return new Promise((resolve, reject) => {
        // AbortSignal.timeout() limits the whole request including the answer. Its timer is unref'ed
        // and needs no cleanup when the adapter stops.
        const timeout = AbortSignal.timeout(timeoutMs);
        const signal = stop ? AbortSignal.any([timeout, stop]) : timeout;
        /**
         * Rejects with a TimeoutError when the time limit cut the request off, otherwise with the error itself.
         *
         * @param e error of the request or the answer
         */
        const fail = (e: Error): void => reject(timeout.aborted ? new TimeoutError(timeoutMs) : e);
        const options: RequestOptions = {
            method: 'POST',
            headers: { ...headers, 'Content-Length': Buffer.byteLength(body) },
            // No keep-alive: one request every 5 minutes, an idle socket would only hold memory.
            agent: false,
            autoSelectFamilyAttemptTimeout: CONNECT_ATTEMPT_MS,
            signal,
        };
        const req = client.request(url, options, res => {
            const chunks: Buffer[] = [];
            let size = 0;
            res.on('data', (chunk: Buffer) => {
                if (size < MAX_ANSWER_BYTES) {
                    chunks.push(chunk);
                    size += chunk.length;
                }
            });
            res.on('end', () =>
                resolve({
                    status: res.statusCode ?? 0,
                    text: Buffer.concat(chunks).toString('utf8', 0, Math.min(size, MAX_ANSWER_BYTES)),
                }),
            );
            res.on('error', fail);
        });
        req.on('error', fail);
        req.end(body);
    });
}

/**
 * Checks whether the server answers at all (any HTTP status counts), without sending a measurement.
 *
 * @param url URL to ask with a HEAD request
 * @param timeoutMs time limit
 * @returns null when reachable, otherwise the reason
 */
export function checkReachable(url: string, timeoutMs: number): Promise<string | null> {
    const client = url.startsWith('http:') ? http : https;
    return new Promise(resolve => {
        const options: RequestOptions = {
            method: 'HEAD',
            agent: false,
            autoSelectFamilyAttemptTimeout: CONNECT_ATTEMPT_MS,
            timeout: timeoutMs,
        };
        const req = client.request(url, options, res => {
            res.resume();
            resolve(null);
        });
        req.on('timeout', () => req.destroy(new TimeoutError(timeoutMs)));
        req.on('error', e => resolve(connectionErrorText(e)));
        req.end();
    });
}
