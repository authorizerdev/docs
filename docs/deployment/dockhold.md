---
sidebar_position: 12
title: Dockhold
description: "Deploy Authorizer on Dockhold from GitHub with a managed PostgreSQL database and an always-on HTTPS URL."
---

# Deploy on Dockhold

## Introduction

[Dockhold](https://dockhold.eu/) puts an app online from a GitHub repository at an always-on HTTPS URL, with a managed PostgreSQL database and no servers to run.

## Requirements

A [Dockhold account](https://app.dockhold.eu/login). Authorizer with a managed database fits the free allowance (December 2026, see [pricing](https://dockhold.eu/pricing)).

## Deploy an Authorizer Instance

Deploy an Authorizer instance with a managed PostgreSQL database:

[![Deploy on Dockhold](https://dockhold.eu/button.svg)](https://app.dockhold.eu/new?repo=https://github.com/authorizerdev/authorizer-render&name=authorizer&ref=oss-authorizer)

The button opens the deploy form with the [authorizer-render](https://github.com/authorizerdev/authorizer-render) repository filled in. Its Dockerfile maps environment variables to the v2 CLI flags and listens on the port Dockhold provides.

### Step 1: Add the database

Tick **Add a managed database**. Dockhold injects `DATABASE_URL`, and the image passes it to `--database-url`. `DATABASE_TYPE` defaults to `postgres`, so the database needs nothing else.

### Step 2: Configure for v2

Under **Environment**, add these with **+ Add Variable**:

| Variable | Example Value |
| -------- | ------------- |
| `AUTHORIZER_URL` | `$(DOCKHOLD_APP_URL)` *(Dockhold fills in the app's own HTTPS URL)* |
| `JWT_TYPE` | `HS256` |
| `CLIENT_ID` | `123456` |

Under **Secrets**, add these with **+ New secret**:

| Secret | Example Value |
| ------ | ------------- |
| `ADMIN_SECRET` | *(a strong password for the admin dashboard)* |
| `CLIENT_SECRET` | *(generate with `openssl rand -hex 32`)* |
| `JWT_SECRET` | *(generate with `openssl rand -hex 32`)* |
| `ENCRYPTION_KEY` | *(generate once with `openssl rand -hex 32`)* |

Then click **Deploy app**. The image starts Authorizer with these flags, so there is no start command to change:

```bash
./authorizer \
  --database-type=$DATABASE_TYPE \
  --database-url=$DATABASE_URL \
  --url=$AUTHORIZER_URL \
  --jwt-type=$JWT_TYPE \
  --jwt-secret=$JWT_SECRET \
  --encryption-key=$ENCRYPTION_KEY \
  --admin-secret=$ADMIN_SECRET \
  --client-id=$CLIENT_ID \
  --client-secret=$CLIENT_SECRET \
  --host=0.0.0.0 \
  --http-port=$PORT
```

### Step 3: Check the instance

The app's URL is on its **Overview** page in the Dockhold dashboard. Once the app is running:

- `https://<your-app>.dockhold.app/healthz` returns `{"status":"ok"}`
- `/app` serves the login page
- `/dashboard` serves the admin dashboard; sign in with your `ADMIN_SECRET`

### Optional variables

The image maps the other flags the same way, for example `ALLOWED_ORIGINS` to `--allowed-origins` and `REDIRECT_URIS` to `--redirect-uris`. See the [Dockerfile](https://github.com/authorizerdev/authorizer-render/blob/main/Dockerfile) for the full list and [Server Configuration](../core/server-config) for what each flag does.

## Update Instance

Each deploy builds from the latest commit of [authorizer-render](https://github.com/authorizerdev/authorizer-render). To pin a version, fork it, set the image tag on the `FROM` line of its Dockerfile, and deploy your fork instead.

Find all versions on [GitHub](https://github.com/authorizerdev/authorizer/releases) or [Quay](https://quay.io/repository/authorizer/authorizer).
