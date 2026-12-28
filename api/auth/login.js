const { createHash } = require('node:crypto');
const { callback, random, prepare, setSession } = require('../../lib/admin-auth');

module.exports = function login(req, res) {
  if (!prepare(req, res)) return;
  const state = random();
  const verifier = random();
  setSession(res, state + '.' + verifier);
  const params = new URLSearchParams({
    client_id: process.env.CMS_CLIENT_ID,
    redirect_uri: callback,
    scope: 'public_repo',
    state,
    code_challenge_method: 'S256',
    code_challenge: createHash('sha256').update(verifier).digest('base64url')
  });
  res.redirect(302, 'https://github.com/login/oauth/authorize?' + params);
};
