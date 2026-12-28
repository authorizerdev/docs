---
sidebar_label: FAQ
title: "FAQ: Self-Hosted Authentication with Authorizer"
description: "Short answers about Authorizer: cost, databases, SAML and SCIM, passkeys, permissions, MCP, token verification, scaling and moving from another provider."
---

# Frequently asked questions

## What is Authorizer?

Authorizer is an open-source (Apache-2.0) authentication and authorization server that you host yourself. It handles login, multi-factor authentication, enterprise SSO, permissions and AI agent access, and it stores users in a database you control.

## Is Authorizer free?

Yes. The server is free and open source, and there is no per-user or per-connection fee. You pay for the infrastructure it runs on.

## Which databases can Authorizer use?

It supports 17: PostgreSQL, MySQL, MariaDB, SQLite, libSQL (Turso), SQL Server, YugabyteDB, CockroachDB, PlanetScale, SereneDB, MongoDB, Cassandra, ScyllaDB, ArangoDB, DynamoDB, Couchbase and SurrealDB. See [Databases](./core/databases) for connection strings.

## Does Authorizer support SAML, OIDC and SCIM?

Yes, in the open-source server. Each organization can have its own [SAML 2.0](./enterprise/org-saml) or [OpenID Connect](./enterprise/org-sso-oidc) connection, and a [SCIM 2.0](./enterprise/scim) endpoint that creates, updates and deactivates users. Authorizer can also be the [SAML identity provider](./enterprise/saml-idp) for other apps.

## Does Authorizer support passkeys and MFA?

Yes. Passkeys work as a first factor or a second one. Authenticator apps (TOTP), email codes and SMS codes are also available as second factors. MFA is offered by default at sign-up and login.

## Why does sign-up return no access token?

Since 2.4.0, sign-up and login offer MFA setup first. The response says `Proceed to mfa setup` and has no access token until the user enrols a factor or skips the offer. For local scripts only, start the server with `--disable-mfa`. See [Getting started](./getting-started#verify-it-works).

## How do I verify an Authorizer token in my backend?

Start the server with `RS256` or `ES256` and verify the signature against `/.well-known/jwks.json`, checking the issuer, the audience and that `token_type` is `access_token`. You can also ask the server with an SDK. The [Node.js quickstart](./getting-started/nodejs) shows both.

## Why is `/.well-known/jwks.json` empty?

The server is signing with a shared secret (`HS256`), which has no public key to publish. Switch to `RS256` or `ES256` with `--jwt-private-key` and `--jwt-public-key`.

## Why can't my app on another port log in?

Its origin is not allowed. Start the server with `--allowed-origins` set to both the server's own URL and your app's origin, for example `--allowed-origins=http://localhost:8080,http://localhost:3000`.

## Can Authorizer check permissions on a single document?

Yes. It embeds an [OpenFGA](https://openfga.dev) engine, so you can model relationships and ask whether a user may view one object, or list every object they may view. Start with the [FGA guide](./core/fga-guide).

## Does Authorizer work with MCP and AI agents?

Yes. The server has a built-in [MCP endpoint](./core/mcp), turned on with `--mcp-enabled`, that lets an agent check a user's permissions under that user's token. [Token exchange](./enterprise/token-exchange) issues delegated tokens that name both the agent and the user.

## Can I run more than one replica?

Yes. Replicas share sessions through the database, or through Redis if you set `--redis-url`. Use Redis when you run more than one replica, because rate limits are otherwise counted per replica.

## How does Authorizer compare with Auth0, Clerk or Keycloak?

Auth0 and Clerk are hosted services. Keycloak and Authorizer are both servers you run yourself. The [comparison pages](https://authorizer.dev/alternatives) go through each one factor by factor, with sources.
