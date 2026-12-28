---
sidebar_position: 4
sidebar_label: Node.js
title: "Node.js and Express Authentication Quickstart"
description: "Protect a Node.js or Express API with Authorizer. Verify access tokens locally with JWKS, or ask the server with the JavaScript SDK."
---

# Protect a Node.js API

This guide protects an Express endpoint with Authorizer access tokens. There are two ways to check a token:

| Question | Verify with JWKS | Validate with the SDK |
| --- | --- | --- |
| How | Checks the signature in your process | Asks the Authorizer server |
| Network call per request | No, the keys are cached | Yes |
| Needs `RS256` or `ES256` | Yes | No |

You need Docker and Node.js 22 or later.

## 1. Start Authorizer

Generate a signing key pair, then start the server with Docker:

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out jwt-private.pem
openssl pkey -in jwt-private.pem -pubout -out jwt-public.pem

docker run -p 8080:8080 \
  -v authorizer_data:/authorizer/data \
  quay.io/authorizer/authorizer:latest \
  --database-type=sqlite \
  --database-url=/authorizer/data/data.db \
  --url=http://localhost:8080 \
  --allowed-origins=http://localhost:8080,http://localhost:3000 \
  --client-id=123456 \
  --client-secret=secret \
  --admin-secret=admin \
  --jwt-type=RS256 \
  --jwt-private-key="$(cat jwt-private.pem)" \
  --jwt-public-key="$(cat jwt-public.pem)" \
  --encryption-key=test-encryption-key
```

`RS256` publishes the public key at `/.well-known/jwks.json`, so any service can verify tokens without sharing a secret. With `HS256` that document is empty.

These secrets are placeholders for local use. See [Server Configuration](../core/server-config) for production flags.

## 2. Protect a route

### Option A: verify with JWKS

```bash
npm init -y && npm pkg set type=module
npm install express jose
```

```js title="server.js"
import express from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const AUTHORIZER_URL = process.env.AUTHORIZER_URL ?? 'http://localhost:8080';
const CLIENT_ID = process.env.CLIENT_ID ?? '123456';

const jwks = createRemoteJWKSet(new URL(`${AUTHORIZER_URL}/.well-known/jwks.json`));

async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: AUTHORIZER_URL,
      audience: CLIENT_ID,
    });
    if (payload.token_type !== 'access_token') throw new Error('not an access token');
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
}

const app = express();
app.get('/me', requireAuth, (req, res) => res.json({ id: req.user.sub, roles: req.user.roles }));
app.listen(process.env.PORT ?? 3001);
```

### Option B: validate with the SDK

```bash
npm init -y && npm pkg set type=module
npm install express @authorizerdev/authorizer-js
```

```js title="server.js"
import express from 'express';
import { Authorizer } from '@authorizerdev/authorizer-js';

const AUTHORIZER_URL = process.env.AUTHORIZER_URL ?? 'http://localhost:8080';

const auth = new Authorizer({
  authorizerURL: AUTHORIZER_URL,
  redirectURL: AUTHORIZER_URL,
  clientID: process.env.CLIENT_ID ?? '123456',
  // Node sends no Origin header; Authorizer's CSRF guard requires one.
  extraHeaders: { Origin: AUTHORIZER_URL },
});

async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  const { data, errors } = await auth.validateJWTToken({ token_type: 'access_token', token });
  if (errors.length || !data?.is_valid) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  req.user = data.claims;
  next();
}

const app = express();
app.get('/me', requireAuth, (req, res) => res.json({ id: req.user.sub, roles: req.user.roles }));
app.listen(process.env.PORT ?? 3001);
```

## 3. Try it

```bash
node server.js
```

Sign up once at `http://localhost:8080/app` and finish or skip the MFA offer. Then get a token from the API:

```bash
TOKEN=$(curl -s http://localhost:8080/graphql \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:8080' \
  -d '{"query":"mutation { login(params: { email: \"you@example.com\", password: \"your-password\" }) { access_token } }"}' \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['data']['login']['access_token'])")

curl -i http://localhost:3001/me                                      # 401
curl -i http://localhost:3001/me -H "Authorization: Bearer $TOKEN"    # 200
```

If you enrolled in MFA, `access_token` is empty until the second factor is verified. Use a [frontend quickstart](./react) to get a token that way.

## Next steps

- [Check permissions per document or record](../core/fga-guide)
- [Service-to-service tokens](../core/client-registry)
- [JavaScript SDK reference](../sdks/authorizer-js)
