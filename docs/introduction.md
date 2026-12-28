---
sidebar_position: 1
slug: /
sidebar_label: Introduction
title: "Documentation: Open-Source, Self-Hosted Auth"
description: Authorizer is an open-source authentication and authorization server you host yourself, with login, SSO, permissions and AI agent access. Start here.
---

# Authorizer documentation

**Authorizer** is an open-source (Apache-2.0) authentication and authorization server that you run yourself, with your users stored in your own database. One Go binary handles login, enterprise SSO, fine-grained permissions and access for AI agents.

## Add auth to your app

<div className="card-list">

- [**React**](./getting-started/react) Login, sign-up and MFA in one component
- [**Next.js**](./getting-started/nextjs) App Router login and a protected route
- [**Node.js**](./getting-started/nodejs) Verify tokens in an Express API
- [**Go**](./getting-started/go) Middleware for `net/http`
- [**Python**](./getting-started/python) A FastAPI dependency
- [**MCP and AI agents**](./core/mcp) Let an agent check what a user may see

</div>

## Run it locally

```bash
docker run -p 8080:8080 \
  -v authorizer_data:/authorizer/data \
  quay.io/authorizer/authorizer:latest \
  --database-type=sqlite \
  --database-url=/authorizer/data/data.db \
  --url=http://localhost:8080 \
  --client-id=123456 \
  --client-secret=secret \
  --admin-secret=admin \
  --jwt-type=HS256 \
  --jwt-secret=test \
  --encryption-key=test-encryption-key
```

Open `http://localhost:8080/app` (login) and `http://localhost:8080/dashboard` (admin secret `admin`). The `authorizer_data` volume keeps the SQLite database across restarts. `--url` is required. An app on another origin, such as a dev server on `http://localhost:3000`, also needs `--allowed-origins=http://localhost:8080,http://localhost:3000`. These values are placeholders for local use only.

Other ways to run it: [from source](./getting-started), [Kubernetes](./deployment/kubernetes), [Helm](./deployment/helm-chart) or a [one-click platform](./deployment).

## Find what you need

<div className="card-list">

- [**Server configuration**](./core/server-config) Every command-line flag
- [**OAuth 2.0 and OpenID Connect**](./core/oauth2-oidc) Endpoints and flows
- [**Permissions**](./core/fga-guide) Model access with OpenFGA, by example
- [**Enterprise SSO**](./enterprise/organizations) SAML, OIDC and SCIM per customer
- [**Agent delegation**](./enterprise/token-exchange) Tokens that name the agent and the user
- [**Security hardening**](./core/security) Checklist for production
- [**Upgrade from v1**](./migration/v1-to-v2) What changed and how to move
- [**Common questions**](./faq) Short answers about features, cost and limits

</div>

## How it fits together

![Diagram of an app, the Authorizer server and the database that stores its users](/img/authorizer-arch.png)

Your app sends people to Authorizer to sign in, over standard OAuth 2.0 and OpenID Connect or through an SDK. Authorizer stores users in your database and returns signed tokens, which your backend verifies. All configuration is passed as command-line flags; nothing is read from a `.env` file or stored in the database.

Prefer video? Watch the [introduction to Authorizer](https://www.youtube.com/watch?v=DFgo0TuA4c8).

## Features

- Sign-in / Sign-up with email ID and password
- Secure session management with HTTP-only cookies
- Email verification
- [OAuth2 and OpenID Connect](./core/oauth2-oidc) compatible APIs
- APIs to update profile securely
- Forgot password flow using email
- Social logins (Google, GitHub, Facebook, LinkedIn, Apple, Discord, X, Twitch, Roblox, Microsoft)
- Role-based access management and [fine-grained authorization (FGA)](./core/authorization) via an embedded [OpenFGA](https://openfga.dev) ([Zanzibar](https://research.google/pubs/pub48190/) ReBAC) engine
- Password-less login with magic link
- [WebAuthn](https://www.w3.org/TR/webauthn-2/) / [passkey](https://fidoalliance.org/passkeys/) registration and login
- Multi-factor authentication: [TOTP](https://datatracker.ietf.org/doc/html/rfc6238), email OTP, SMS OTP, and passkey as a second factor
- SMS OTP via [Twilio](https://www.twilio.com)
- Enterprise SSO — [SAML 2.0](https://www.oasis-open.org/standard/saml/) as Service Provider and Identity Provider, OIDC federation, verified email domains, and home realm discovery ([SSO guide](./core/sso-guide))
- [SCIM 2.0](https://datatracker.ietf.org/doc/html/rfc7644) user and group provisioning ([SCIM](./enterprise/scim))
- [Organizations and multi-tenancy](./enterprise/organizations) with org-scoped admin roles
- Machine-to-machine auth (`client_credentials`) and secretless workload identity — [RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523) client assertions, [SPIFFE](https://spiffe.io) JWT-SVIDs, Kubernetes [TokenReview](https://kubernetes.io/docs/reference/kubernetes-api/authentication-resources/token-review-v1/) ([Workload Identity](./enterprise/workload-identity))
- Agent delegation via [RFC 8693](https://datatracker.ietf.org/doc/html/rfc8693) token exchange ([Token Exchange](./enterprise/token-exchange))
- Email templating and webhooks
- Rate limiting, security hardening, and [Prometheus](https://prometheus.io) metrics ([Metrics & Monitoring](./core/metrics-monitoring))
- [GraphQL](./core/graphql-api), [REST](./core/rest-api), and [gRPC](./core/grpc) APIs
- [MCP server](./core/mcp) for AI agents

## Supported databases

Authorizer stores users in any of 17 databases:

- PostgreSQL, MySQL, MariaDB, SQLite, libSQL / Turso, SQL Server
- MongoDB, ArangoDB, Couchbase, SurrealDB
- Cassandra, ScyllaDB, DynamoDB
- Yugabyte, PlanetScale, CockroachDB, SereneDB

See [Databases](./core/databases) for connection string formats.

## SDKs

| Language | Package | Status |
| --- | --- | --- |
| [JavaScript / TypeScript](./sdks/authorizer-js) | `@authorizerdev/authorizer-js` | Stable, browser and Node.js, includes admin API |
| [React](./sdks/authorizer-react) | `@authorizerdev/authorizer-react` | Stable, with ready-made components |
| [Go](./sdks/authorizer-go) | `github.com/authorizerdev/authorizer-go/v2` | Stable, includes admin API |
| [Python](./sdks/authorizer-python) | `authorizer-py` | Published on PyPI, sync and async, includes admin API |
| [Vue](./sdks/authorizer-vue) | `@authorizerdev/authorizer-vue` | Beta, no admin API |
| [Svelte](./sdks/authorizer-svelte) | `@authorizerdev/authorizer-svelte` | Beta, no admin API |
| [Flutter](./sdks/authorizer-flutter) | Not on pub.dev yet | In progress |

Any other language can use the [REST](./core/rest-api), [GraphQL](./core/graphql-api) or [gRPC](./core/grpc) API, or a standard OpenID Connect client.

## Roadmap

- React Native SDK
- Android Native SDK
- iOS Native SDK
- PHP SDK
- WordPress plugin
- AMI / Digital Ocean Droplet
- Azure deployment
- Vue / Svelte admin client and protocol parity with authorizer-js
