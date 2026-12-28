---
sidebar_position: 3
sidebar_label: Next.js
title: "Next.js Authentication Quickstart (App Router)"
description: "Add self-hosted authentication to a Next.js App Router project with Authorizer: login UI, sessions and a protected route handler."
---

# Add authentication to a Next.js app

This guide adds login to a Next.js App Router project and protects a route handler by verifying the access token against Authorizer's public keys. It was tested with Next.js 16.

You need Docker and Node.js 20 or later.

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

`--allowed-origins` must list your app's origin, or the browser cannot log in. The login page is at `http://localhost:8080/app` and the admin dashboard at `http://localhost:8080/dashboard`.

`RS256` publishes the public key at `/.well-known/jwks.json`, so any service can verify tokens without sharing a secret. With `HS256` that document is empty.

These secrets are placeholders for local use. See [Server Configuration](../core/server-config) for production flags.

## 2. Install the packages

```bash
npm install @authorizerdev/authorizer-react jose
```

```bash title=".env.local"
NEXT_PUBLIC_AUTHORIZER_URL=http://localhost:8080
NEXT_PUBLIC_AUTHORIZER_CLIENT_ID=123456
```

## 3. Add the provider

```tsx title="app/providers.tsx"
'use client';

import { AuthorizerProvider } from '@authorizerdev/authorizer-react';
import '@authorizerdev/authorizer-react/styles.css';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthorizerProvider
      config={{
        authorizerURL: process.env.NEXT_PUBLIC_AUTHORIZER_URL!,
        redirectURL: typeof window !== 'undefined' ? window.location.origin : '',
        clientID: process.env.NEXT_PUBLIC_AUTHORIZER_CLIENT_ID!,
      }}
    >
      {children}
    </AuthorizerProvider>
  );
}
```

```tsx title="app/layout.tsx"
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

## 4. Add login to a page

```tsx title="app/page.tsx"
'use client';

import { Authorizer, useAuthorizer } from '@authorizerdev/authorizer-react';

export default function Home() {
  const { user, token, loading, logout } = useAuthorizer();

  if (loading) return <p>Loading…</p>;
  if (!user) return <Authorizer />;

  async function callApi() {
    const res = await fetch('/api/me', {
      headers: { Authorization: `Bearer ${token?.access_token}` },
    });
    console.log(await res.json());
  }

  return (
    <main>
      <p>Signed in as {user.email}</p>
      <button onClick={callApi}>Call my API</button>
      <button onClick={logout}>Log out</button>
    </main>
  );
}
```

## 5. Protect a route handler

The handler checks the signature, issuer, audience and token type. Anything else gets a 401.

```ts title="app/api/me/route.ts"
import { createRemoteJWKSet, jwtVerify } from 'jose';

const AUTHORIZER_URL = process.env.NEXT_PUBLIC_AUTHORIZER_URL!;
const jwks = createRemoteJWKSet(new URL(`${AUTHORIZER_URL}/.well-known/jwks.json`));

export async function GET(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /i, '');
  if (!token) return Response.json({ error: 'unauthorized' }, { status: 401 });

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: AUTHORIZER_URL,
      audience: process.env.NEXT_PUBLIC_AUTHORIZER_CLIENT_ID,
    });
    if (payload.token_type !== 'access_token') throw new Error('not an access token');
    return Response.json({ id: payload.sub, roles: payload.roles });
  } catch {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
}
```

## 6. Run it

```bash
npm run dev
```

Open `http://localhost:3000`, sign up, and press **Call my API**. The browser console shows your user id and roles. Without a token, the route answers 401:

```bash
curl -i http://localhost:3000/api/me
```

Sign-up offers multi-factor authentication by default. The component shows the setup screen, and the user can enrol or skip it. The access token arrives after that step.

## Next steps

- [Check permissions per document or record](../core/fga-guide)
- [React components](../sdks/authorizer-react/components) and [hooks](../sdks/authorizer-react/hooks)
- [Add enterprise SSO](../enterprise/organizations)
