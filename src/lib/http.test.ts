import assert from 'node:assert/strict';
import * as http from 'node:http';
import type { AddressInfo } from 'node:net';
import { checkReachable, connectionErrorText, MAX_ANSWER_BYTES, postText } from './http';

describe('postText', () => {
    let server: http.Server;
    let url = '';
    let received = '';

    before(done => {
        server = http.createServer((req, res) => {
            let data = '';
            req.on('data', c => (data += c));
            req.on('end', () => {
                received = data;
                if (req.url === '/slow') {
                    return; // never answers
                }
                if (req.url === '/big') {
                    res.end('x'.repeat(MAX_ANSWER_BYTES * 2));
                    return;
                }
                res.writeHead(202, { 'Content-Type': 'application/json' });
                res.end('{"status":{"overall":"green"}}');
            });
        });
        server.listen(0, '127.0.0.1', () => {
            url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
            done();
        });
    });
    after(done => {
        server.closeAllConnections();
        server.close(() => done());
    });

    it('sends the body and returns status and text', async () => {
        const res = await postText(`${url}/v1`, '{"a":1}', { 'Content-Type': 'application/json' }, 2000);
        assert.equal(received, '{"a":1}');
        assert.equal(res.status, 202);
        assert.ok(res.text.includes('green'));
    });

    it('cuts off very large answers', async () => {
        const res = await postText(`${url}/big`, '', {}, 2000);
        assert.equal(res.text.length, MAX_ANSWER_BYTES);
    });

    it('fails with a timeout when the server does not answer', async () => {
        let error: unknown;
        try {
            await postText(`${url}/slow`, '', {}, 200);
        } catch (e) {
            error = e;
        }
        assert.ok(error instanceof Error);
        assert.equal(error.name, 'TimeoutError');
    });
});

describe('connectionErrorText', () => {
    it('names the reason when IPv4 and IPv6 both fail (error without message)', () => {
        const e = Object.assign(new AggregateError([new Error('a'), new Error('b')]), { code: 'ECONNREFUSED' });
        assert.equal(e.message, '');
        assert.equal(connectionErrorText(e), 'ECONNREFUSED');
        assert.equal(connectionErrorText(new Error('socket hang up')), 'socket hang up');
    });
});

describe('checkReachable', () => {
    it('reports a server that answers as reachable', async () => {
        const server = http.createServer((_req, res) => res.end());
        await new Promise<void>(r => server.listen(0, '127.0.0.1', r));
        const port = (server.address() as AddressInfo).port;
        assert.equal(await checkReachable(`http://127.0.0.1:${port}/`, 2000), null);
        server.close();
    });

    it('returns the reason when nothing answers', async () => {
        assert.equal(typeof (await checkReachable('http://127.0.0.1:1/', 2000)), 'string');
    });
});
