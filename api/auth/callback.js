const { callback, cookie, random, prepare, setSession } = require('../../lib/admin-auth');

module.exports = async function complete(req, res) {
  if (!prepare(req, res)) return;
  const { state, code } = req.query;
  const [expected, verifier] = (req.cookies[cookie] || '').split('.');
  if (!expected || !verifier || state !== expected || typeof code !== 'string' || !code) {
    return res.status(400).send('Invalid or expired login. Return to /admin/ and retry.');
  }
  setSession(res, '');
  try {
    const exchange = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams({
        client_id: process.env.CMS_CLIENT_ID,
        client_secret: process.env.CMS_CLIENT_SECRET,
        code_verifier: verifier, redirect_uri: callback, code
      }),
      signal: AbortSignal.timeout(8000)
    });
    if (!exchange.ok) throw new Error();
    const { access_token: token } = await exchange.json();
    if (!token) return res.status(401).send('GitHub authorization failed.');
    const user = await fetch('https://api.github.com/user', {
      headers: { Authorization: 'Bearer ' + token, 'User-Agent': 'dosk-admin' },
      signal: AbortSignal.timeout(8000)
    });
    if (!user.ok) throw new Error();
    // Only SpringHack may sign into this personal blog.
    if ((await user.json()).id !== 2389889) return res.status(403).send('Access denied.');

    // Preserve the existing Netlify CMS session format without a token in the URL.
    const nonce = random();
    const session = JSON.stringify({ token, backendName: 'github' }).replaceAll('<', '\\u003c');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Security-Policy',
      "default-src 'none'; frame-ancestors 'none'; script-src 'nonce-" + nonce + "'");
    res.send(`<!doctype html><script nonce="${nonce}">
      localStorage.setItem('netlify-cms-user', JSON.stringify(${session}));
      location.replace('/admin/');
    </script>`);
  } catch {
    res.status(502).send('GitHub is unavailable. Return to /admin/ and retry.');
  }
};
