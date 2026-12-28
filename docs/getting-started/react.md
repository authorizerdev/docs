---
sidebar_position: 2
sidebar_label: React
title: "React Authentication Quickstart"
description: "Add login, signup, social sign-in and MFA to a React app with Authorizer, an open-source auth server you host. Complete, tested code."
---

# Add authentication to a React app

This guide adds login, sign-up, logout and a persistent session to a React app. It uses `@authorizerdev/authorizer-react`, whose `<Authorizer />` component renders every login method your server has enabled.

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

`--allowed-origins` must list your app's origin, or the browser cannot log in. The login page is at `http://localhost:8080/app` and the admin dashboard at `http://localhost:8080/dashboard`.

These secrets are placeholders for local use. See [Server Configuration](../core/server-config) for production flags.

## 2. Install the SDK

Start from any React app. To create one with Vite:

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm install @authorizerdev/authorizer-react
```

## 3. Add login

Replace `src/App.jsx`:

```jsx title="src/App.jsx"
import {
  AuthorizerProvider,
  Authorizer,
  useAuthorizer,
} from '@authorizerdev/authorizer-react';
import '@authorizerdev/authorizer-react/styles.css';

function Account() {
  const { user, loading, logout } = useAuthorizer();

  if (loading) return <p>Loading…</p>;
  if (!user) return <Authorizer />; // login, signup, social login and MFA

  return (
    <main>
      <p>Signed in as {user.email}</p>
      <button onClick={logout}>Log out</button>
    </main>
  );
}

export default function App() {
  return (
    <AuthorizerProvider
      config={{
        authorizerURL: 'http://localhost:8080',
        redirectURL: window.location.origin,
        clientID: '123456', // the server's --client-id
      }}
    >
      <Account />
    </AuthorizerProvider>
  );
}
```

## 4. Run it

```bash
npm run dev -- --port 3000
```

Open `http://localhost:3000` and sign up. Reload the page: you are still signed in, because the session lives in an HTTP-only cookie on the Authorizer domain.

Sign-up offers multi-factor authentication by default. The component shows the setup screen, and the user can enrol or skip it. The access token arrives after that step.

## Call your API

`useAuthorizer()` also returns `token`. Send `token.access_token` as a bearer token and verify it in your backend with the [Node.js](./nodejs), [Go](./go) or [Python](./python) quickstart.

## Next steps

- [Customize the components](../sdks/authorizer-react/components) or build your own form with the [hooks](../sdks/authorizer-react/hooks)
- [Next.js quickstart](./nextjs)
- [Turn on social login and other flags](../core/server-config)
