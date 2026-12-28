const { randomBytes } = require('node:crypto');

const callback = 'https://dosk.win/api/auth/callback';
const cookie = '__Host-dosk-oauth';
const random = () => randomBytes(32).toString('base64url');

function prepare(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).end();
    return false;
  }
  if (!process.env.CMS_CLIENT_ID || !process.env.CMS_CLIENT_SECRET) {
    res.status(503).send('Admin OAuth is not configured.');
    return false;
  }
  return true;
}

function setSession(res, value) {
  res.setHeader('Set-Cookie',
    cookie + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + (value ? 600 : 0));
}

module.exports = { callback, cookie, random, prepare, setSession };
