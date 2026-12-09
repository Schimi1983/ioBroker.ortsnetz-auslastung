import { expect } from 'chai';
import * as http from 'node:http';
import type { AddressInfo } from 'node:net';
import { checkReachable, MAX_ANSWER_BYTES, postText } from './http';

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
        expect(received).to.equal('{"a":1}');
        expect(res.status).to.equal(202);
        expect(res.text).to.contain('green');
    });

    it('cuts off very large answers', async () => {
        const res = await postText(`${url}/big`, '', {}, 2000);
        expect(res.text.length).to.equal(MAX_ANSWER_BYTES);
    });

    it('fails with a timeout when the server does not answer', async () => {
        let error: unknown;
        try {
            await postText(`${url}/slow`, '', {}, 200);
        } catch (e) {
            error = e;
        }
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).name).to.equal('TimeoutError');
    });
});

describe('checkReachable', () => {
    it('reports a server that answers as reachable', async () => {
        const server = http.createServer((_req, res) => res.end());
        await new Promise<void>(r => server.listen(0, '127.0.0.1', r));
        const port = (server.address() as AddressInfo).port;
        expect(await checkReachable(`http://127.0.0.1:${port}/`, 2000)).to.equal(null);
        server.close();
    });

    it('returns the reason when nothing answers', async () => {
        expect(await checkReachable('http://127.0.0.1:1/', 2000)).to.be.a('string');
    });
});
