const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const login = require('../api/auth/login');
const callback = require('../api/auth/callback');

process.env.CMS_CLIENT_ID = 'test-client';
process.env.CMS_CLIENT_SECRET = 'test-secret';
function response() {
  return {
    headers: {}, statusCode: 200,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.statusCode = code; return this; },
    redirect(code, url) { this.statusCode = code; this.url = new URL(url); },
    send(body) { this.body = body; },
    end() {}
  };
}
function start() {
  const res = response();
  login({ method: 'GET' }, res);
  const params = res.url.searchParams;
  assert.equal(res.statusCode, 302);
  assert.equal(params.get('redirect_uri'), 'https://dosk.win/api/auth/callback');
  assert.equal(params.has('client_secret'), false);
  const cookie = res.headers['Set-Cookie'];
  assert.match(cookie, /Secure; HttpOnly; SameSite=Lax/);
  const [name, value] = cookie.split(';')[0].split('=');
  const [state, verifier] = value.split('.');
  assert.equal(state, params.get('state'));
  assert.equal(createHash('sha256').update(verifier).digest('base64url'), params.get('code_challenge'));
  return { method: 'GET', cookies: { [name]: value }, query: { state, code: 'test-code' } };
}
test('invalid state never exchanges a code', async t => {
  const fetch = t.mock.method(global, 'fetch', () => { throw new Error(); });
  const req = start();
  req.query.state = 'bad';
  const res = response();
  await callback(req, res);
  assert.equal(res.statusCode, 400);
  assert.equal(fetch.mock.callCount(), 0);
});
for (const id of [2389889, 1]) {
  test('OAuth callback for GitHub user ' + id, async t => {
    const req = start();
    t.mock.method(global, 'fetch', async (url, options) => {
      if (url === 'https://api.github.com/user') {
        assert.equal(options.headers.Authorization, 'Bearer fake-token');
        return Response.json({ id });
      }
      assert.equal(options.body.get('code_verifier'), Object.values(req.cookies)[0].split('.')[1]);
      return Response.json({ access_token: 'fake-token' });
    });
    const res = response();
    await callback(req, res);
    assert.match(res.headers['Cache-Control'], /no-store/);
    assert.match(res.headers['Set-Cookie'], /Max-Age=0/);
    assert.ok(!res.body.includes('test-secret'));
    if (id === 2389889) {
      assert.equal(res.statusCode, 200);
      assert.match(res.body, /netlify-cms-user/);
      assert.match(res.body, /fake-token/);
    } else {
      assert.equal(res.statusCode, 403);
      assert.ok(!res.body.includes('fake-token'));
    }
  });
}
