/**
 * Small HTTP client for the one POST request every 5 minutes.
 *
 * Uses node:https instead of the global fetch(): fetch loads Node's bundled undici on first use,
 * which costs a few MB of memory for the whole lifetime of the process.
 */
import * as http from 'node:http';
import * as https from 'node:https';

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

/** Answers are a few hundred bytes; anything far larger is cut off so a broken server cannot fill the memory. */
export const MAX_ANSWER_BYTES = 64 * 1024;

/**
 * Sends a POST request and returns status and body text.
 *
 * @param url target URL (https, or http for tests)
 * @param body request body
 * @param headers request headers
 * @param timeoutMs overall time limit for the request including the answer
 */
export function postText(
    url: string,
    body: string,
    headers: Record<string, string>,
    timeoutMs: number,
): Promise<HttpAnswer> {
    const client = url.startsWith('http:') ? http : https;
    return new Promise((resolve, reject) => {
        let timer: NodeJS.Timeout | undefined = undefined;
        /**
         * Rejects once and stops the timer.
         *
         * @param e error of the request or the answer
         */
        const fail = (e: Error): void => {
            clearTimeout(timer);
            reject(e);
        };
        const req = client.request(
            url,
            {
                method: 'POST',
                headers: { ...headers, 'Content-Length': Buffer.byteLength(body) },
                // No keep-alive: one request every 5 minutes, an idle socket would only hold memory.
                agent: false,
            },
            res => {
                const chunks: Buffer[] = [];
                let size = 0;
                res.on('data', (chunk: Buffer) => {
                    if (size < MAX_ANSWER_BYTES) {
                        chunks.push(chunk);
                        size += chunk.length;
                    }
                });
                res.on('end', () => {
                    clearTimeout(timer);
                    resolve({
                        status: res.statusCode ?? 0,
                        text: Buffer.concat(chunks).toString('utf8', 0, Math.min(size, MAX_ANSWER_BYTES)),
                    });
                });
                res.on('error', fail);
            },
        );
        timer = setTimeout(() => req.destroy(new TimeoutError(timeoutMs)), timeoutMs);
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
        const req = client.request(url, { method: 'HEAD', agent: false, timeout: timeoutMs }, res => {
            res.resume();
            resolve(null);
        });
        req.on('timeout', () => req.destroy(new TimeoutError(timeoutMs)));
        req.on('error', e => resolve(e.message));
        req.end();
    });
}
