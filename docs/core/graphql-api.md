---
sidebar_position: 5
title: GraphQL API
description: "Authorizer's GraphQL API: queries and mutations for signup, login, sessions, profiles, permissions and the underscore-prefixed admin operations."
---

# GraphQL API

Authorizer instance supports GraphQL natively and thus helps you share the common schema for your frontend applications.

You can play with GraphQL API using the GraphQL playground that comes with your Authorizer instance. Access GraphQL playground on the instance same as of your Authorizer instance URL.

> Note super admin only queries / mutations starts with underscore `_`.

Table of Contents

- [GraphQL API](./graphql-api)
  - [Public APIs](#public-apis)
    - [Queries](#queries)
      - [`meta`](#meta)
      - [`session`](#session)
      - [`profile`](#profile)
      - [`validate_jwt_token`](#validate_jwt_token)
      - [`validate_session`](#validate_session)
      - [`check_permissions`](#check_permissions)
      - [`list_permissions`](#list_permissions)
    - [Mutations](#mutations)
      - [`signup`](#signup)
      - [`login`](#login)
      - [`magic_link_login`](#magic_link_login)
      - [`logout`](#logout)
      - [`update_profile`](#update_profile)
      - [`verify_email`](#verify_email)
      - [`resend_verify_email`](#resend_verify_email)
      - [`forgot_password`](#forgot_password)
      - [`reset_password`](#reset_password)
      - [`revoke`](#revoke)
      - [`verify_otp`](#verify_otp)
      - [`resend_otp`](#resend_otp)
      - [`verify_totp`](#verify_totp)
      - [`deactivate_account`](#deactivate_account)
  - [Authorizer Admin APIs](#authorizer-admin-apis)
    - [Admin Authentication](#admin-authentication)
      - [`_admin_login`](#_admin_login)
      - [`_admin_logout`](#_admin_logout)
      - [`_admin_session`](#_admin_session)
      - [`_admin_meta`](#_admin_meta)
    - [Users](#users)
      - [`_users`](#_users)
      - [`_user`](#_user)
      - [`_update_user`](#_update_user)
      - [`_delete_user`](#_delete_user)
      - [`_verification_requests`](#_verification_requests)
    - [Access Control](#access-control)
      - [`_revoke_access`](#_revoke_access)
      - [`_enable_access`](#_enable_access)
      - [`_invite_members`](#_invite_members)
    - [Webhooks](#webhooks)
      - [`_add_webhook`](#_add_webhook)
      - [`_update_webhook`](#_update_webhook)
      - [`_delete_webhook`](#_delete_webhook)
      - [`_webhook`](#_webhook)
      - [`_webhooks`](#_webhooks)
      - [`_webhook_logs`](#_webhook_logs)
      - [`_test_endpoint`](#_test_endpoint)
    - [Email Templates](#email-templates)
      - [`_add_email_template`](#_add_email_template)
      - [`_update_email_template`](#_update_email_template)
      - [`_delete_email_template`](#_delete_email_template)
      - [`_email_templates`](#_email_templates)
    - [Audit Logs](#audit-logs)
      - [`_audit_logs`](#_audit_logs)
    - [Authorization (FGA)](#authorization-fga)
      - [`_fga_write_model`](#_fga_write_model)
      - [`_fga_get_model`](#_fga_get_model)
      - [`_fga_write_tuples`](#_fga_write_tuples)
      - [`_fga_delete_tuples`](#_fga_delete_tuples)
      - [`_fga_read_tuples`](#_fga_read_tuples)
      - [`_fga_list_users`](#_fga_list_users)
      - [`_fga_expand`](#_fga_expand)
      - [`_fga_reset`](#_fga_reset)

## Public APIs

### Queries

### `meta`

Query to get the `meta` information about your authorizer instance. eg, version, configurations, etc
It returns `Meta` type with the following possible values

| Key                               | Description                                                   |
| --------------------------------- | ------------------------------------------------------------- |
| `version`                         | Authorizer version that is currently deployed                 |
| `client_id`                       | Identifier for your instance                                  |
| `is_google_login_enabled`         | It gives information if google login is configured or not     |
| `is_github_login_enabled`         | It gives information if github login is configured or not     |
| `is_facebook_login_enabled`       | It gives information if facebook login is configured or not   |
| `is_discord_login_enabled`        | It gives information if discord login is configured or not    |
| `is_email_verification_enabled`   | It gives information if email verification is enabled or not  |
| `is_basic_authentication_enabled` | It gives information, if basic auth is enabled or not         |
| `is_magic_link_login_enabled`     | It gives information if password less login is enabled or not |
| `is_sign_up_enabled`              | It gives information if sign up is enabled or not             |
| `is_totp_mfa_enabled`             | Whether [TOTP](https://datatracker.ietf.org/doc/html/rfc6238) MFA enrollment and login are available           |
| `is_email_otp_mfa_enabled`        | Whether email OTP MFA enrollment and login are available (requires SMTP configured) |
| `is_sms_otp_mfa_enabled`          | Whether SMS OTP MFA enrollment and login are available (requires [Twilio](https://www.twilio.com) configured) |
| `is_webauthn_enabled`             | Whether [WebAuthn](https://www.w3.org/TR/webauthn-2/)/passkey enrollment is available              |

**Sample Query**

```graphql
query {
  meta {
    version
    client_id
    is_google_login_enabled
    is_github_login_enabled
    is_facebook_login_enabled
    is_discord_login_enabled
    is_email_verification_enabled
    is_basic_authentication_enabled
    is_magic_link_login_enabled
    is_sign_up_enabled
    is_totp_mfa_enabled
    is_email_otp_mfa_enabled
    is_sms_otp_mfa_enabled
    is_webauthn_enabled
  }
}
```

### `session`

Query to get the `session` information.

> Note: Session information should be present as HTTP Cookie. If the information is not present or an invalid data is present it throws `unauthorized` error

This query can take a optional input `params` of type `SessionQueryInput` which includes `roles` to verify if the current token is valid for a given roles.

**Request Params**

| Key                    | Description                                                                                                                                                                  | Required |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `roles`                | Array of string with valid roles                                                                                                                                             | false    |
| `scope`                | List of openID scopes. If not present default scopes ['openid', 'email', 'profile'] is used                                                                                  | false    |
| `required_relations`   | `[FgaRelationInput!]` — each `{ relation!, object! }`. Gates the session on [fine-grained authorization](./authorization): every pair is checked against the authenticated caller with AND semantics, fail-closed. Requires FGA enabled. | false    |

It returns `AuthResponse` type with the following keys.

**Response**

| Key                             | Description                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`                       | Error / Success message from server                                                                                                               |
| `should_show_email_otp_screen`  | Boolean value for frontend application to show otp input for email based login screen                                                             |
| `should_show_mobile_otp_screen` | Boolean value for frontend application to show otp input for mobile based login screen                                                            |
| `access_token`                  | accessToken that frontend application can use for further authorized requests                                                                     |
| `expires_in`                    | timestamp when the current token is going to expire, so that frontend can request for new access token                                            |
| `id_token`                      | JWT token holding the user information                                                                                                            |
| `refresh_token`                 | When scope includes `offline_access`, Long living token is returned which can be used to get new access tokens. This is rotated with each request |
| `user`                          | User object with all the basic profile information                                                                                                |

**Sample Query**

```graphql
query {
  session(params: {
    roles: ["admin"]
  }) {
    message
    access_token
    expires_in
    user {
      id
      email
      roles
    }
  }
}
```

### `profile`

Query to get the `profile` information of a user. It returns `User` type with the following keys.

> Note: this is authorized route, so Authorization Header with bearer access token must be present or HTTPs cookie should be present.

| Key                            | Description                                                  |
| ------------------------------ | ------------------------------------------------------------ |
| `id`                           | user unique identifier                                       |
| `email`                        | email address of user                                        |
| `given_name`                   | first name of user                                           |
| `family_name`                  | last name of user                                            |
| `signup_methods`               | methods using which user have signed up, eg: `google,github` |
| `email_verified`               | timestamp at which the email address was verified            |
| `picture`                      | profile picture URL                                          |
| `roles`                        | List of roles assigned to user                               |
| `middle_name`                  | middle name of user                                          |
| `nickname`                     | nick name of user                                            |
| `preferred_username`           | preferred username (defaults to email currently)             |
| `gender`                       | gender of user                                               |
| `birthdate`                    | birthdate of user                                            |
| `phone_number`                 | phone number of user                                         |
| `phone_number_verified`        | if phone number is verified                                  |
| `created_at`                   | timestamp at which the user entry was created                |
| `updated_at`                   | timestamp at which the user entry was updated                |
| `app_data`                     | extra information with respect to your application           |
| `revoked_timestamp`            | timestamp at which the user access was revoked               |
| `is_multi_factor_auth_enabled` | identifies if multifactor auth is enabled for user           |

**Sample Query**

```graphql
query {
  profile {
    given_name
    family_name
    email
    picture
    roles
  }
}
```

### `validate_jwt_token`

Query to validate the given jwt token. This query needs input `params` of type `ValidateJWTTokenInput`

**Request Parameters**
| Key                    | Description                                                                                                                                                                  | Required |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `token_type`           | Type of token that needs to be validated. One of `access_token`, `refresh_token`, `id_token`.                                                                                | `true`   |
| `token`                | JWT string                                                                                                                                                                   | `true`   |
| `roles`                | Array of roles to validate the JWT token for                                                                                                                                 | `false`  |
| `required_relations`   | `[FgaRelationInput!]` — each `{ relation!, object! }`. Gates validation on [fine-grained authorization](./authorization): AND semantics, fail-closed. Requires FGA enabled.  | `false`  |

It returns `ValidateJWTTokenResponse` type with the following keys.

**Response**

| Key        | Description                                                |
| ---------- | ---------------------------------------------------------- |
| `is_valid` | Boolean indicating if given token was valid or not         |
| `claims`   | JSON object of the claims in token. [authorizer >= 1.1.23] |

**Sample Query**

```graphql
query {
  validate_jwt_token(params: {
    token_type: "access_token",
    token: "some jwt token",
    required_relations: [{ relation: "can_edit", object: "document:1" }]
  }) {
    is_valid
    claims
  }
}
```

### `validate_session`

Query to validate the browser session. This query needs input `params` of type `ValidateSessionInput`

**Request Parameters**
| Key                    | Description                                                                                                                                                                  | Required |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `cookie`               | Browser cookie. Either the browser HTTP cookie is present or this parameter must be supplied.                                                                                | `false`  |
| `roles`                | Array of roles to validate session for                                                                                                                                       | `false`  |
| `required_relations`   | `[FgaRelationInput!]` — each `{ relation!, object! }`. Gates validation on [fine-grained authorization](./authorization): AND semantics, fail-closed. Requires FGA enabled.  | `false`  |

It returns `ValidateSessionResponse` type with the following keys.

**Response**

| Key        | Description                                                 |
| ---------- | ----------------------------------------------------------- |
| `is_valid` | Boolean indicating if given session/cookie was valid or not |

**Sample Query**

```graphql
query {
  validate_session(params: {
    cookie: ""
  }) {
    is_valid
  }
}
```

### `check_permissions`

> `check_permissions` and `list_permissions` answer authorization questions against the embedded FGA (ReBAC) engine. They require a valid session or bearer token. The subject is pinned server-side from the caller's token/cookie; the optional `user` is honored only for super-admins or when it equals the caller's own subject. See [Authorization (FGA)](./authorization) for the full model.

Evaluate one or more permission checks in a single call. Returns `{ results { relation object allowed } }`, positionally aligned with `checks` and echoing each pair.

Input `CheckPermissionsInput`:

| Key      | Description                                                                                              | Required |
| -------- | -------------------------------------------------------------------------------------------------------- | -------- |
| `checks` | `[PermissionCheckInput!]!` — each `{ relation!, object!, contextual_tuples? }`.                           | `true`   |
| `user`   | Subject ("type:id", bare id → `user:<id>`). Honored only for super-admins or self; defaults to the caller. | `false`  |

```graphql
query {
  check_permissions(params: {
    checks: [
      { relation: "can_view", object: "document:1" },
      { relation: "can_edit", object: "document:1" }
    ]
  }) {
    results { relation object allowed }
  }
}
```

Each check accepts optional `contextual_tuples` — extra tuples evaluated for that one check only and never persisted. Useful for "what-if" checks and request-time facts:

```graphql
query {
  check_permissions(params: {
    checks: [
      {
        relation: "can_view",
        object: "document:1",
        contextual_tuples: [
          { user: "user:1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed", relation: "viewer", object: "document:1" }
        ]
      }
    ]
  }) {
    results { relation object allowed }
  }
}
```

### `list_permissions`

List what the subject can access. With both `relation` and `object_type` set it answers "which `object_type`s can I `relation`?". Either or both filters may be omitted — every matching (type, relation) pair of the active model is then enumerated, so an empty input returns **all** permissions the subject holds.

Input `ListPermissionsInput`:

| Key           | Description                                                                                              | Required |
| ------------- | -------------------------------------------------------------------------------------------------------- | -------- |
| `relation`    | Relation to list for (e.g. `can_view`). Omit to enumerate every relation of the active model.            | `false`  |
| `object_type` | Object type to enumerate (e.g. `document`). Omit to enumerate every type of the active model.            | `false`  |
| `user`        | Subject ("type:id", bare id → `user:<id>`). Honored only for super-admins or self; defaults to the caller. | `false`  |

**Response** `ListPermissionsResponse`:

| Key           | Description                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `objects`     | Distinct fully-qualified object ids the subject holds the queried permission on (e.g. `["document:1", "document:7"]`). |
| `permissions` | The `(object, relation)` detail pairs — relevant when no `relation` filter was supplied.                                |
| `truncated`   | `true` when the result was capped (1000 entries) and more permissions exist.                                            |

```graphql
query {
  list_permissions(params: {
    relation: "can_view",
    object_type: "document"
  }) {
    objects
    permissions { object relation }
    truncated
  }
}
```

`FgaTupleInput` (used by `contextual_tuples` above and by the admin operations) is `{ user: String!, relation: String!, object: String! }`.


### Mutations

### `signup`

A mutation to signup users using email and password. It accepts `params` of type `SignUpInput` with following keys as parameter. Either `email` or `phone_number` is required to signup

**Request Params**

| Key                | Description                                                                                 | Required |
| ------------------ | ------------------------------------------------------------------------------------------- | -------- |
| `email`            | Email address of user                                                                       | false    |
| `password`         | Password that user wants to set                                                             | true     |
| `confirm_password` | Value same as password to make sure that its user and not robot                             | true     |
| `given_name`       | First name of the user                                                                      | false    |
| `family_name`      | Last name of the user                                                                       | false    |
| `picture`          | Profile picture URL                                                                         | false    |
| `roles`            | List of roles to be assigned. If not specified `DEFAULT_ROLE` value of env will be used     | false    |
| `middle_name`      | middle name of user                                                                         | false    |
| `nickname`         | nick name of user                                                                           | false    |
| `gender`           | gender of user                                                                              | false    |
| `birthdate`        | birthdate of user                                                                           | false    |
| `phone_number`     | phone number of user                                                                        | false    |
| `scope`            | List of openID scopes. If not present default scopes ['openid', 'email', 'profile'] is used | false    |
| `redirect_uri`     | URI where the user should be redirected after signup verification                           | false    |

This mutation returns `AuthResponse` type with following keys

**Response**

| Key                             | Description                                                                                                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`                       | Success / Error message from server                                                                                                                                                 |
| `should_show_email_otp_screen`  | Boolean value for frontend application to show otp input for email based login screen                                                                                               |
| `should_show_mobile_otp_screen` | Boolean value for frontend application to show otp input for mobile based login screen                                                                                              |
| `access_token`                  | Token that can be used for further authorized requests. This is only returned if `DISABLE_EMAIL_NOTIFICATION` is set to `true` in environment variables                             |
| `expires_in`                    | Timestamp when the access Token will expire so that frontend can request new token. This is only returned if `DISABLE_EMAIL_NOTIFICATION` is set to `true` in environment variables |
| `user`                          | User object with its profile keys mentioned [above](#profile). This is only returned if `DISABLE_EMAIL_NOTIFICATION` is set to `true` in environment variables                    |

**Sample Mutation**

```graphql
mutation {
  signup(
    params: { email: "foo@bar.com", password: "test", confirm_password: "test" }
  ) {
    message
  }
}
```

### `login`

A mutation to login users using email and password. It accepts `params` of type `LoginInput` with following keys as parameter.
Either `email` or `phone_number` is required to login

> Note: To enable MFA, go to dashboard and enable MFA for user. By default, TOTP MFA will be enabled. If SMTP details are provided then Mail OTP can also be enabled. One can only enable one MFA at a time.
> Every second factor is verified with the same [`verify_otp`](#verify_otp) mutation — pass `is_totp: true` for an authenticator code, and omit it for an email or SMS code.

**Request Params**

| Key            | Description                                                                                 | Required |
| -------------- | ------------------------------------------------------------------------------------------- | -------- |
| `email`        | Email address of user                                                                       | false    |
| `phone_number` | Phone number of user                                                                        | false    |
| `password`     | Password that user wants to set                                                             | true     |
| `roles`        | Roles to login with                                                                         | false    |
| `scope`        | List of openID scopes. If not present default scopes ['openid', 'email', 'profile'] is used | false    |

This mutation returns `AuthResponse` type with following keys

**Response**

| Key                             | Description                                                                                                                                       |
| ------------------------------- |---------------------------------------------------------------------------------------------------------------------------------------------------|
| `message`                       | Success / Error message from server                                                                                                               |
| `should_show_email_otp_screen`  | Boolean value for frontend application to show otp input for email based login screen                                                             |
| `should_show_mobile_otp_screen` | Boolean value for frontend application to show otp input for mobile based login screen                                                            |
| `access_token`                  | accessToken that frontend application can use for further authorized requests                                                                     |
| `expires_in`                    | timestamp when the current token is going to expire, so that frontend can request for new access token                                            |
| `id_token`                      | JWT token holding the user information                                                                                                            |
| `refresh_token`                 | When scope includes `offline_access`, Long living token is returned which can be used to get new access tokens. This is rotated with each request |
| `user`                          | User object with its profile keys mentioned [above](#profile).                                                                                  |
| `authenticator_scanner_image`   | If TOTP enrollment is in progress, a base64 QR image that can be scanned with an authenticator app                                                |
| `authenticator_secret`          | The TOTP shared secret, for entering by hand when a QR code cannot be scanned                                                                    |
| `authenticator_recovery_codes`  | Recovery codes, returned once when TOTP enrollment completes                                                                                     |

**Sample Mutation**

```graphql
mutation {
  login(params: { email: "foo@bar.com", password: "test" }) {
    user {
      email
      given_name
      family_name
      picture
      roles
    }
    access_token
    expires_in
    message
  }
}
```

### `magic_link_login`

A mutation to perform password less login. It accepts `params` of type `MagicLinkLoginInput` with following keys as parameter. When the operation is successful, it sends user email with magic link to login. This link is valid for 30 minutes only.

> Note: You will need a SMTP server with an email address and password configured as authorizer environment using which system can send emails.

**Request Params**

| Key            | Description                                                                                 | Required |
| -------------- | ------------------------------------------------------------------------------------------- | -------- |
| `email`        | Email address of user                                                                       | true     |
| `roles`        | Roles to login with                                                                         | false    |
| `scope`        | List of openID scopes. If not present default scopes ['openid', 'email', 'profile'] is used | false    |
| `redirect_uri` | URL where user should be redirect after email verification                                  | false    |
| `state`        | Unique string used to verify OAuth state                                                    | false    |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  magic_link_login(params: { email: "foo@bar.com" }) {
    message
  }
}
```

#### How the magic link flow works {#magic-link-flow}

**1. Server configuration.** Start the server with all of these:
`--enable-magic-link-login`, `--enable-email-verification`, and a working SMTP
setup (`--smtp-host`, `--smtp-port`, `--smtp-sender-email`). If
`--enable-email-verification` is off, `magic_link_login` still returns its
usual success message but **no email is sent**.

The response message is the same whether or not the account exists, so the
mutation can't be used to find out which emails are registered. The exception
is when signup is disabled: an unknown email then gets an error.

**2. Choosing the redirect URL.** The redirect URL is chosen in this order:

1. The `redirect_uri` you pass to `magic_link_login`.
2. Otherwise `<--url>/app`, the built-in login UI.

There is no `APP_URL` / `--app-url` setting in v2.

A `redirect_uri` you pass must pass the `--allowed-origins` check
([server config](./server-config)). With the default `--allowed-origins=*`,
only URLs on the server's own `--url` origin are accepted. To send users to an
app on a different origin, add that origin to `--allowed-origins`. A rejected
`redirect_uri` returns `invalid redirect URI`.

The server then adds `roles` (and `state` and `scope` when you pass them) to
the redirect URL as query parameters. Pass a `redirect_uri` without its own
query string.

**3. The emailed link.** The email contains a link to the server, valid for
30 minutes and usable once:

```text
https://<authorizer-url>/verify_email?redirect_uri=<url-encoded-redirect-url>&roles=user&state=<state>&token=<verification-token>
```

Since v2.4.9 every value is URL-encoded and `roles`, `state` and `scope` are
separate parameters. Up to v2.4.8 they were appended, unencoded, to the
`redirect_uri` itself.

The `token` is a single-purpose verification token. It is not an access token.
Don't try to use it as a credential.

**4. The user clicks the link.** [`GET /verify_email`](./endpoints#verify_email)
does the following:

- Checks the `redirect_uri` again and checks the token (signature, expiry,
  purpose, and that the request hasn't been used).
- Marks the email as verified and logs the user in. If MFA applies, it stops
  here and sends the user to the MFA step instead (see **MFA** below).
- Sets the Authorizer **session cookie** in the browser.
- Responds with `307` to the redirect URL, adding only `state`, `nonce` and
  (see below) `code`:

```text
https://your-app.example.com/auth/callback?state=<state>&nonce=<nonce>
```

**The redirect URL never contains `access_token`, `id_token` or
`refresh_token`.** Tokens used to be added to this URL. Because the URL starts
from an email, it ends up in mail-client and browser history, proxy logs and
`Referer` headers, so tokens were removed from it
([GHSA-44vr-f829-xfch](https://github.com/authorizerdev/authorizer/security/advisories/GHSA-44vr-f829-xfch)).
The session cookie is how the login reaches your app.

**5. Your app gets tokens.** On the redirect page, call
[`session`](#session) (`getSession` in authorizer-js) with credentials
included. The browser sends the session cookie and the response contains
`access_token`, `id_token`, `user` and so on. Each call to `session` rotates
the session cookie, so always let the browser store the new `Set-Cookie`
(`credentials: 'include'` does this).

```js
import { Authorizer } from '@authorizerdev/authorizer-js'

const authRef = new Authorizer({
  authorizerURL: 'https://auth.example.com',
  redirectURL: 'https://your-app.example.com/auth/callback',
  clientID: 'YOUR_CLIENT_ID',
})

// Login page: request the email.
await authRef.magicLinkLogin({
  email: 'foo@bar.com',
  redirect_uri: 'https://your-app.example.com/auth/callback',
})

// /auth/callback page (where /verify_email redirects to):
const { data, errors } = await authRef.getSession()
if (data?.access_token) {
  // logged in: data.user, data.access_token, data.id_token
}
```

The session cookie belongs to the Authorizer domain. If your app runs on a
different site, `getSession` is a cross-site request that carries a cookie. It
depends on `--app-cookie-same-site` (default `none`) and on the browser
allowing third-party cookies, the same as any other cookie-based Authorizer
login.

**Authorization code flow (`/authorize` + PKCE).** If you start the
magic-link login with the same `state` used at
[`/authorize`](./endpoints#authorize), `/verify_email` adds a `code` to the
redirect. Since v2.4.9 that code is exchanged at `/oauth/token` like any other
authorization code: it is single-use and needs the PKCE `code_verifier`. A
code is issued only when both of these hold:

- The link is opened **in the same browser that started `/authorize`**.
  `/authorize` sets a short-lived, HttpOnly binding cookie, so opening the
  link on another device or in another browser still signs the user in (session
  cookie) but adds no `code`.
- The redirect target is **exactly** the `redirect_uri` that `/authorize`
  recorded.

When no code is issued, run `/authorize` again from your app (for example
`authRef.authorize({ response_type: 'code', ... })`). The browser now has a
session cookie, so `/authorize` redirects straight back with a code.

Up to v2.4.8 the code added by `/verify_email` could not be exchanged
(`/oauth/token` returned `invalid_grant`); use the same re-run of `/authorize`
there.

**Exact redirect URIs (`--redirect-uris`).** When `--redirect-uris` is set,
`/verify_email` requires the `redirect_uri` to match a registered URI exactly.
Since v2.4.9 the emailed link carries the `redirect_uri` unchanged, so
magic-link login works with exact redirect URIs. Up to v2.4.8 the link
appended `?roles=...` to the `redirect_uri`, the match failed with
`400 invalid redirect uri`, and you had to use `--allowed-origins` instead.

**MFA.** MFA is on by default, so expect this step on a user's first magic
link. `/verify_email` withholds the session when any of these is true:

- The user has enrolled a second factor.
- `--enforce-mfa` is set.
- MFA applies to the user and they have not skipped setup yet.

In that case it sets no session cookie. It sets a short-lived (3-minute) MFA
session cookie instead and redirects to the redirect URL with `mfa_required=1`,
`mfa_methods=<comma-separated list>` and `mfa_gate`. The `state`, `nonce` and
`code` parameters are not added. For example:

```text
https://your-app.example.com/auth/callback?mfa_gate=offer&mfa_methods=totp%2Cwebauthn%2Cemail_otp&mfa_required=1
```

`mfa_gate=verify` means the user must prove a factor they already enrolled.
`mfa_gate=offer` means they are offered enrollment and may skip it. Your page
completes the step with the MFA mutations, such as [`verify_otp`](#verify_otp),
or [`skip_mfa_setup`](#skip_mfa_setup) for an `offer`. Those calls identify
the user from the MFA session cookie and return the tokens, after which
`getSession` works as above. The built-in `/app` UI handles these parameters.
If you don't want the MFA step, start the server with `--disable-mfa`. If the
user's MFA is locked, the redirect carries an `error` parameter instead.

### `logout`

Mutation to logout user. This is authorized request and accepts `token` as HTTP cookie or Authorization header with `Bearer token`.
This action clears the session data from server. It returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  logout {
    message
  }
}
```

### `update_profile`

Mutation to update profile of user. It accepts `params` of type `UpdateProfileInput` with following keys as parameter

> Note: this is authorized route and Authorization with bearer access token is required

**Request Params**

| Key                  | Description                                                                                                                                                      | Required |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `given_name`         | New first name of the user                                                                                                                                       | false    |
| `family_name`        | New last name of the user                                                                                                                                        | false    |
| `email`              | New email of th user. This will logout the user and send the new verification mail to user if `DISABLE_EMAIL_NOTIFICATION` is set to false                       | false    |
| `old_password`       | In case if user wants to change password they need to specify the older password here. In this scenario `newPassword` and `confirmNewPassword` will be required. | false    |
| `newPassword`        | New password that user wants to set. In this scenario `old_password` and `confirmNewPassword` will be required                                                   | false    |
| `confirmNewPassword` | Value same as the new password to make sure it matches the password entered by user. In this scenario `old_password` and `newPassword` will be required          | false    |
| `middle_name`        | New middle name of user                                                                                                                                          | false    |
| `nickname`           | New nick name of user                                                                                                                                            | false    |
| `gender`             | New gender of user                                                                                                                                               | false    |
| `birthdate`          | New birthdate of user                                                                                                                                            | false    |
| `phone_number`       | New phone number of user                                                                                                                                         | false    |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  update_profile(params: { given_name: "bob" }) {
    message
  }
}
```

### `verify_email`

Mutation to verify email address of user. It accepts `params` of type `VerifyEmailInput` with following keys as parameter

**Request Params**

| Key     | Description                   | Required |
| ------- | ----------------------------- | -------- |
| `token` | Token sent for verifying user | true     |

This mutation returns `AuthResponse` type with following keys

**Response**

| Key                             | Description                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`                       | Success / Error message from server                                                                                                               |
| `should_show_email_otp_screen`  | Boolean value for frontend application to show otp input for email based login screen                                                             |
| `should_show_mobile_otp_screen` | Boolean value for frontend application to show otp input for mobile based login screen                                                            |
| `access_token`                  | accessToken that frontend application can use for further authorized requests                                                                     |
| `expires_in`                    | timestamp when the current token is going to expire, so that frontend can request for new access token                                            |
| `id_token`                      | JWT token holding the user information                                                                                                            |
| `refresh_token`                 | When scope includes `offline_access`, Long living token is returned which can be used to get new access tokens. This is rotated with each request |
| `user`                          | User object with its profile keys mentioned [above](#profile).                                                                                  |

**Sample Mutation**

```graphql
mutation {
  verify_email(params: { token: "some token" }) {
    user {
      email
      given_name
      family_name
      picture
    }
    access_token
    expires_in
    message
  }
}
```

### `resend_verify_email`

Mutation to resend verification email. This is helpful if user does not receive verification email. It accepts `params` of type `ResendVerifyEmailInput` with following keys as parameter

**Request Params**

| Key          | Description                                                                                                                    | Required |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `email`      | Email on which the verification email is not received                                                                          | true     |
| `identifier` | Which type of verification request it is. `basic_auth_signup`, `update_email`, `forgot_password` are the supported identifiers | true     |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  resend_verify_email(
    params: { email: "foo@bar.com", identifier: "basic_auth_signup" }
  ) {
    message
  }
}
```

### `forgot_password`

Mutation to reset the password in case user have forgotten it. For security reasons this is 2 step process, we send email to the registered and then the are redirect to reset password url through the link in that email. In the first step, it accepts `params` of type `ForgotPasswordInput` with following keys as parameter

**Request Params**

| Key     | Description                                  | Required |
| ------- | -------------------------------------------- | -------- |
| `email` | Email for which password needs to be changed | true     |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  forgot_password(params: { email: "foo@bar.com" }) {
    message
  }
}
```

### `reset_password`

Mutation to reset the password. For security reasons this is 2 step process, we send email to the registered and then the are redirect to reset password url through the link in that email. In the second step, it accepts `params` of type `ResetPasswordInput` with following keys as parameter

On success, this also synchronously revokes all of the user's existing sessions and refresh tokens — see [Refresh tokens](./security#refresh-tokens).

**Request Params**

| Key                | Description                                                                 | Required |
| ------------------ | --------------------------------------------------------------------------- | -------- |
| `token`            | Token sent via email in step 1                                              | true     |
| `password`         | New password that user wants to set                                         | true     |
| `confirm_password` | Same as password just to make sure the values match and is entered by human | true     |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  reset_password(
    params: { token: "some token", password: "test", confirm_password: "test" }
  ) {
    message
  }
}
```

### `revoke`

Mutation to revoke refresh token.

**Request Params**

| Key             | Description                         | Required |
| --------------- | ----------------------------------- | -------- |
| `refresh_token` | Refresh token that needs to revoked | true     |

```graphql
mutation {
  revoke(params: { refresh_token: "token" }) {
    message
  }
}
```

### `verify_otp`

Mutation to verify OTP sent to the user. It accepts `params` of type `VerifyOTPRequest` with following keys as parameter

**Request Params**

| Key            | Description                                        | Required |
| -------------- | -------------------------------------------------- | -------- |
| `email`        | Email address of user                              | false    |
| `phone_number` | Phone number of user                               | false    |
| `otp`          | OTP (One Time Password) sent to user email address | true     |
| `is_totp`      | Set `true` when the code came from an authenticator app rather than email/SMS. Also completes TOTP enrollment after `totp_mfa_setup` | false |
| `state`        | Authorization-code grant flow state, to obtain a `code` for an in-progress `/authorize` request | false |

Either `email` or `phone_number` is required

This mutation returns `AuthResponse` type with following keys

**Response**

| Key                             | Description                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`                       | Success / Error message from server                                                                                                               |
| `should_show_email_otp_screen`  | Boolean value for frontend application to show otp input for email based login screen                                                             |
| `should_show_mobile_otp_screen` | Boolean value for frontend application to show otp input for mobile based login screen                                                            |
| `access_token`                  | accessToken that frontend application can use for further authorized requests                                                                     |
| `expires_in`                    | timestamp when the current token is going to expire, so that frontend can request for new access token                                            |
| `id_token`                      | JWT token holding the user information                                                                                                            |
| `refresh_token`                 | When scope includes `offline_access`, Long living token is returned which can be used to get new access tokens. This is rotated with each request |
| `user`                          | User object with its profile keys mentioned [above](#profile).                                                                                    |

**Sample Mutation**

```graphql
mutation {
  verify_otp(params: { email: "foo@bar.com", otp: "AB123C" }) {
    user {
      email
      given_name
      family_name
      picture
      roles
    }
    access_token
    expires_in
    message
  }
}
```

### `resend_otp`

Mutation to resend OTP to the user. It accepts `params` of type `ResendOTPRequest` with following keys as parameter

**Request Params**

| Key            | Description           | Required |
| -------------- | --------------------- | -------- |
| `email`        | Email address of user | false    |
| `phone_number` | Phone number of user  | false    |

Either `email` or `phone_number` is required

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  resend_otp(params: { email: "foo@bar.com" }) {
    message
  }
}
```

### `skip_mfa_setup`

Completes an in-progress, token-withheld MFA first-time-setup offer by recording that the caller explicitly declined it, then issues the access token that was withheld (see [Withheld-token first-time setup](../core/security#withheld-token-first-time-setup)). Accepts `params` of type `SkipMfaSetupRequest`.

**Request Params**

| Key            | Description                                                  | Required |
| -------------- | ------------------------------------------------------------- | -------- |
| `email`        | Email address of the user (resolves the pending MFA session)  | false    |
| `phone_number` | Phone number of the user (resolves the pending MFA session)   | false    |
| `state`        | Authorization-code-grant state, same as `verify_otp`          | false    |

Either `email` or `phone_number` is required. Returns `AuthResponse` (same shape as [`verify_otp`](#verify_otp)). Fails with an error when MFA is org-enforced (`--enforce-mfa`) — enforcement is never skippable.

```graphql
mutation {
  skip_mfa_setup(params: { email: "foo@bar.com" }) {
    access_token
    expires_in
    message
  }
}
```

### `lock_mfa`

Records that the caller lost access to their only enrolled MFA factor(s), permanently locking the account until an admin recovers it (see [Lockout & admin recovery](../core/security#lockout--admin-recovery)). Only allowed when the caller has no verified email/SMS OTP fallback enrolled — use that instead of locking if one exists. Does **not** issue a token. Accepts `params` of type `LockMfaRequest`.

**Request Params**

| Key            | Description            | Required |
| -------------- | ----------------------- | -------- |
| `email`        | Email address of the user | false |
| `phone_number` | Phone number of the user   | false |

Either `email` or `phone_number` is required. Returns `Response`.

```graphql
mutation {
  lock_mfa(params: { email: "foo@bar.com" }) {
    message
  }
}
```

### `email_otp_mfa_setup`

Sends a one-time code to the caller's own email and creates an unverified email-OTP MFA enrollment; verify it with [`verify_otp`](#verify_otp) to activate. Accepts `params` of type `OtpMfaSetupRequest`. Dual-mode: with a valid bearer token/session, `params` is ignored and the code goes to the already-authenticated caller (the settings-screen "add a second factor" flow); without one, `email`/`phone_number` resolve the pending MFA session cookie (the withheld first-time-setup flow).

**Request Params**

| Key            | Description                                                        | Required |
| -------------- | -------------------------------------------------------------------- | -------- |
| `email`        | Email address (MFA-session-cookie mode only; ignored when bearer-authenticated) | false |
| `phone_number` | Phone number (MFA-session-cookie mode only; ignored when bearer-authenticated)  | false |

Returns `Response`.

```graphql
mutation {
  email_otp_mfa_setup(params: { email: "foo@bar.com" }) {
    message
  }
}
```

### `sms_otp_mfa_setup`

Sends a one-time code to the caller's own phone number and creates an unverified SMS-OTP MFA enrollment. Same dual-mode permissions and `verify_otp` activation relationship as [`email_otp_mfa_setup`](#email_otp_mfa_setup). Accepts `params` of type `OtpMfaSetupRequest` (same fields as above). Returns `Response`.

```graphql
mutation {
  sms_otp_mfa_setup(params: { phone_number: "+10000000000" }) {
    message
  }
}
```

### `verify_totp`

Completes an in-progress, token-withheld MFA first-time-setup offer by recording that the caller explicitly declined it, then issues the access token that was withheld (see [Withheld-token first-time setup](../core/security#withheld-token-first-time-setup)). Accepts `params` of type `SkipMfaSetupRequest`.

**Request Params**

| Key            | Description                                                  | Required |
| -------------- | ------------------------------------------------------------- | -------- |
| `email`        | Email address of the user (resolves the pending MFA session)  | false    |
| `phone_number` | Phone number of the user (resolves the pending MFA session)   | false    |
| `state`        | Authorization-code-grant state, same as `verify_otp`          | false    |

Either `email` or `phone_number` is required. Returns `AuthResponse` (same shape as [`verify_otp`](#verify_otp)). Fails with an error when MFA is org-enforced (`--enforce-mfa`) — enforcement is never skippable.

This call is authenticated by the MFA session, not a bearer token — none has been issued yet. The session arrives in a `Set-Cookie` header on the `signup`/`login` response and goes back in a `Cookie` header here, so **any HTTP client can complete the flow**, not only a browser. See [Completing the flow from a non-browser client](../core/security#completing-the-flow-from-a-non-browser-client).

```graphql
mutation {
  skip_mfa_setup(params: { email: "foo@bar.com" }) {
    access_token
    expires_in
    message
  }
}
```

### `lock_mfa`

Records that the caller lost access to their only enrolled MFA factor(s), permanently locking the account until an admin recovers it (see [Lockout & admin recovery](../core/security#lockout--admin-recovery)). Only allowed when the caller has no verified email/SMS OTP fallback enrolled — use that instead of locking if one exists. Does **not** issue a token. Accepts `params` of type `LockMfaRequest`.

**Request Params**

| Key            | Description            | Required |
| -------------- | ----------------------- | -------- |
| `email`        | Email address of the user | false |
| `phone_number` | Phone number of the user   | false |

Either `email` or `phone_number` is required. Returns `Response`.

```graphql
mutation {
  lock_mfa(params: { email: "foo@bar.com" }) {
    message
  }
}
```

### `email_otp_mfa_setup`

Sends a one-time code to the caller's own email and creates an unverified email-OTP MFA enrollment; verify it with [`verify_otp`](#verify_otp) to activate. Accepts `params` of type `OtpMfaSetupRequest`. Dual-mode: with a valid bearer token/session, `params` is ignored and the code goes to the already-authenticated caller (the settings-screen "add a second factor" flow); without one, `email`/`phone_number` resolve the pending MFA session cookie (the withheld first-time-setup flow).

**Request Params**

| Key            | Description                                                        | Required |
| -------------- | -------------------------------------------------------------------- | -------- |
| `email`        | Email address (MFA-session-cookie mode only; ignored when bearer-authenticated) | false |
| `phone_number` | Phone number (MFA-session-cookie mode only; ignored when bearer-authenticated)  | false |

Returns `Response`.

```graphql
mutation {
  email_otp_mfa_setup(params: { email: "foo@bar.com" }) {
    message
  }
}
```

### `sms_otp_mfa_setup`

Sends a one-time code to the caller's own phone number and creates an unverified SMS-OTP MFA enrollment. Same dual-mode permissions and `verify_otp` activation relationship as [`email_otp_mfa_setup`](#email_otp_mfa_setup). Accepts `params` of type `OtpMfaSetupRequest` (same fields as above). Returns `Response`.

```graphql
mutation {
  sms_otp_mfa_setup(params: { phone_number: "+10000000000" }) {
    message
  }
}
```

### `totp_mfa_setup`

Generates a fresh TOTP secret, QR image, and recovery codes for the caller to enroll as an MFA method — the TOTP twin of [`email_otp_mfa_setup`](#email_otp_mfa_setup) / [`sms_otp_mfa_setup`](#sms_otp_mfa_setup). Unlike those, nothing is sent anywhere: the enrollment payload comes back directly, so the caller scans or enters it, then completes enrollment via [`verify_otp`](#verify_otp) with `is_totp: true`.

Same dual-mode permissions as the other setup mutations: an already-authenticated caller adding a second factor, or a caller in the withheld first-time MFA-offer state identified by the MFA session cookie. Accepts `params` of type `OtpMfaSetupRequest`. Returns `AuthResponse`.

```graphql
mutation {
  totp_mfa_setup {
    message
    should_show_totp_screen
    authenticator_scanner_image
    authenticator_secret
    authenticator_recovery_codes
  }
}
```

### `webauthn_registration_options`

Returns the WebAuthn creation options (an opaque JSON string) to pass to the browser's `navigator.credentials.create()`. Takes optional top-level `email` / `phone_number` scalars rather than a `params` object. Returns `WebauthnRegistrationOptionsResponse` (`{ options }`).

### `webauthn_registration_verify`

Submits the credential the browser produced to finish registering a passkey. Accepts `params` of type `WebauthnRegistrationVerifyRequest`. Returns `AuthResponse`: on the MFA-session-cookie path this also completes the gate and issues the withheld access token; on the ordinary authenticated path `access_token` is null.

### `webauthn_login_options`

Returns the WebAuthn request options for `navigator.credentials.get()`. Omit `email` for the usernameless (discoverable credential) ceremony. Returns `WebauthnLoginOptionsResponse` (`{ options }`).

### `webauthn_login_verify`

Submits the signed assertion to complete passkey login. Accepts `params` of type `WebauthnLoginVerifyRequest`. Returns `AuthResponse` with tokens.

### `webauthn_credentials`

Lists the authenticated caller's own registered passkeys. Returns `[WebauthnCredentialInfo!]!`. Requires authentication.

### `webauthn_delete_credential`

Deletes one of the authenticated caller's own passkeys by `id`. Returns `Response`. Requires authentication.

### `verify_totp`

Generates a fresh TOTP secret, QR image, and recovery codes for the caller to enroll as an MFA method — the TOTP twin of [`email_otp_mfa_setup`](#email_otp_mfa_setup) / [`sms_otp_mfa_setup`](#sms_otp_mfa_setup). Unlike those, nothing is sent anywhere: the enrollment payload comes back directly, so the caller scans or enters it, then completes enrollment via [`verify_otp`](#verify_otp) with `is_totp: true`.

Same dual-mode permissions as the other setup mutations: an already-authenticated caller adding a second factor, or a caller in the withheld first-time MFA-offer state identified by the MFA session cookie. Accepts `params` of type `OtpMfaSetupRequest`. Returns `AuthResponse`.

```graphql
mutation {
  totp_mfa_setup {
    message
    should_show_totp_screen
    authenticator_scanner_image
    authenticator_secret
    authenticator_recovery_codes
  }
}
```

### `webauthn_registration_options`

Returns the WebAuthn creation options (an opaque JSON string) to pass to the browser's `navigator.credentials.create()`. Takes optional top-level `email` / `phone_number` scalars rather than a `params` object. Returns `WebauthnRegistrationOptionsResponse` (`{ options }`).

### `webauthn_registration_verify`

Submits the credential the browser produced to finish registering a passkey. Accepts `params` of type `WebauthnRegistrationVerifyRequest`. Returns `AuthResponse`: on the MFA-session-cookie path this also completes the gate and issues the withheld access token; on the ordinary authenticated path `access_token` is null.

### `webauthn_login_options`

Returns the WebAuthn request options for `navigator.credentials.get()`. Omit `email` for the usernameless (discoverable credential) ceremony. Returns `WebauthnLoginOptionsResponse` (`{ options }`).

### `webauthn_login_verify`

Submits the signed assertion to complete passkey login. Accepts `params` of type `WebauthnLoginVerifyRequest`. Returns `AuthResponse` with tokens.

### `webauthn_credentials`

Lists the authenticated caller's own registered passkeys. Returns `[WebauthnCredentialInfo!]!`. Requires authentication.

### `webauthn_delete_credential`

Deletes one of the authenticated caller's own passkeys by `id`. Returns `Response`. Requires authentication.

### Verifying TOTP {#verify_totp}

There is no separate `verify_totp` mutation. TOTP codes go through
[`verify_otp`](#verify_otp) with `is_totp: true` — the same mutation that verifies
email and SMS codes, so one code path handles every second factor.

**Request Params** (`VerifyOTPRequest`)

| Key            | Description                                          | Required |
|----------------|------------------------------------------------------|----------|
| `email`        | Email address of user                                | false    |
| `phone_number` | Phone number of user                                 | false    |
| `otp`          | Code from the authenticator app                      | true     |
| `is_totp`      | Must be `true` for an authenticator code             | true     |
| `state`        | Authorization-code grant flow state                  | false    |

Either `email` or `phone_number` is required — it identifies which pending login
this code belongs to. The same call completes enrollment after
[`totp_mfa_setup`](#totp_mfa_setup).

This mutation returns `AuthResponse` type with following keys

**Response**

| Key                             | Description                                                                                                                                       |
| ------------------------------- |---------------------------------------------------------------------------------------------------------------------------------------------------|
| `message`                       | Success / Error message from server                                                                                                               |
| `access_token`                  | accessToken that frontend application can use for further authorized requests                                                                     |
| `expires_in`                    | timestamp when the current token is going to expire, so that frontend can request for new access token                                            |
| `id_token`                      | JWT token holding the user information                                                                                                            |
| `refresh_token`                 | When scope includes `offline_access`, Long living token is returned which can be used to get new access tokens. This is rotated with each request |
| `user`                          | User object with its profile keys mentioned [above](#profile).                                                                                    |
| `authenticator_recovery_codes`  | Recovery codes, returned once when TOTP enrollment completes.                                                                                     |

**Sample Mutation**

```graphql
mutation {
  verify_otp(params: { email: "foo@bar.com", otp: "AB123C", is_totp: true }) {
    user {
      email
      given_name
      family_name
      picture
      roles
    }
    access_token
    expires_in
    message
  }
}
```

### `deactivate_account`

Mutation to deactivate the user account `deactivate_account`. It returns `Response` type with the following keys.

> Note: this is authorized route, so Authorization Header with bearer access token must be present or HTTPs cookie should be present.

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  deactivate_account {
    message
  }
}
```

## Authorizer Admin APIs

All admin operations require super-admin authentication via either the `x-authorizer-admin-secret` header or the `authorizer.admin` HTTP-only session cookie (set by `_admin_login`). Except `_admin_login`, which may be called without an existing session. The same operations are also available over gRPC and REST through the `AuthorizerAdminService` (see the [gRPC](./grpc.md) and [REST](./rest-api.md) references).

### Admin Authentication

#### `_admin_login`

Mutation to signup administrator. This only works if `ADMIN_SECRET` env is not set. It accepts `params` of type `AdminSignupInput` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

| Key            | Description                        | Required |
| -------------- | ---------------------------------- | -------- |
| `admin_secret` | Secure secret with >= 6 characters | `true`   |

This mutation returns `Response` type with message

**Sample Mutation**

```graphql
mutation {
  _admin_signup(params: { admin_secret: "some string" }) {
    message
  }
}
```

### `_admin_login`

Mutation to login administrator. It accepts `params` of type `AdminLoginInput` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

| Key            | Description                        | Required |
| -------------- | ---------------------------------- | -------- |
| `admin_secret` | Secure secret with >= 6 characters | `true`   |

This mutation returns `Response` type with message

**Sample Mutation**

```graphql
mutation {
  _admin_login(params: { admin_secret: "some string" }) {
    message
  }
}
```

#### `_admin_logout`

Mutation to logout administrator. It does not have any params

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

This mutation returns `Response` type with message

**Sample Mutation**

```graphql
mutation {
  _admin_logout {
    message
  }
}
```

#### `_admin_session`

Query to get admin session for dashboard

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

```json
{
  "x-authorizer-admin-secret": "ADMIN_SECRET"
}
```

| Key       | Description                          |
| --------- | ------------------------------------ |
| `message` | Success response message from server |

**Sample Query**

```graphql
query {
  _admin_session {
    message
  }
}
```

#### `_admin_meta`

Query to get admin metadata (server info available to admins). Returns all fields from `meta` plus admin-only fields.

**Admin-only fields**

| Key                                 | Description                                                |
| ----------------------------------- | ---------------------------------------------------------- |
| `is_multi_factor_auth_service_enabled` | Whether at least one MFA method is available (at least one method enabled and its provider configured) |

**Sample Query**

```graphql
query {
  _admin_meta {
    version
    client_id
    is_totp_mfa_enabled
    is_email_otp_mfa_enabled
    is_sms_otp_mfa_enabled
    is_multi_factor_auth_service_enabled
  }
}
```

### Users

#### `_users`

Query to get all the `_users`. This query is only allowed for super admins. It returns array of users `Users` with below mentioned keys.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer.admin` as http only cookie.

```json
{
  "x-authorizer-admin-secret": "ADMIN_SECRET"
}
```

It can take optional `params` input of type `ListUsersRequest` with following keys

**Request Params**

| Key          | Description                                                                           | Required | Default |
| ------------ | ------------------------------------------------------------------------------------- | -------- | ------- |
| `pagination` | Object with `page` and `limit` for pagination                                         | false    | page: 1, limit: 10 |
| `query`      | Case-insensitive substring filter (matches against user ID, email, given_name, family_name, nickname). Empty or absent means no filter. | false    | empty   |

**Sample Query**

```graphql
query {
  _users(params: {
    pagination: {
      page: 2
      limit: 10
    }
  }) {
    pagination {
      offset
      total
      page
      limit
    }
    users {
      id
      given_name
      family_name
      email
      picture
      roles
    }
  }
}
```

#### `_user`

Query to get a specific user by either id or email.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer.admin` as http only cookie.

```json
{
  "x-authorizer-admin-secret": "ADMIN_SECRET"
}
```

It requires either of following parameters

**Request Param**

| Key     | Description            | Required |
| ------- | ---------------------- | -------- |
| `id`    | Identifier of the user | false    |
| `email` | User's email address   | false    |

**Sample Query**

```graphql
query {
  _user(params: {
    id: '123-123123-1231231'
  }) {
    id
    email
  }
}
```

It returns the whole `User` object mentioned in [profile](#profile) query section

### `_update_user`

Mutation to update the profile of users. This mutation is only allowed for super admins. It accepts `params` of type `UpdateUserInput` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

```json
{
  "x-authorizer-admin-secret": "ADMIN_SECRET"
}
```

**Request Params**

| Key            | Description                       | Required |
| -------------- | --------------------------------- | -------- |
| `id`           | ID of user to be updated          | true     |
| `email`        | New email address of user         | false    |
| `given_name`   | Updated first name of user        | false    |
| `family_name`  | Updated last name of user         | false    |
| `picture`      | Updated picture url of user       | false    |
| `roles`        | Set of new roles for a given user | false    |
| `middle_name`  | New middle name of user           | false    |
| `nickname`     | New nick name of user             | false    |
| `gender`       | New gender of user                | false    |
| `birthdate`    | New birthdate of user             | false    |
| `phone_number` | New phone number of user          | false    |

This mutation returns `User` type with update values

**Sample Mutation**

```graphql
mutation {
  _update_user(
    params: { id: "20", given_name: "Bob", roles: ["user", "admin"] }
  ) {
    id
    given_name
    roles
    createdAt
    updatedAt
  }
}
```

#### `_delete_user`

Mutation to delete user. This mutation is only allowed for super admins. It accepts `params` of type `DeleteUserRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key  | Description                                       | Required |
| ---- | ------------------------------------------------- | -------- |
| `id` | ID of user that needs to be removed from platform | true     |

:::warning Breaking in 2.4.0

This took `email` and now takes `id` only. Email is not an identifier every
account has — a phone-only signup has none — so an email-keyed delete could not
reach those accounts at all, and there was no second identifier accepted.

Pass the `id` you already have from `_users` or `_user`.
:::

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _delete_user(params: { email: "foo@bar.com" }) {
    message
  }
}
```

#### `_verification_requests`

Query to get all the `_verification_requests`. This query is only allowed for super admins. It returns array of verification requests `[VerificationRequest!]!` with following keys.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

```json
{
  "x-authorizer-admin-secret": "ADMIN_SECRET"
}
```

It can take optional `params` input of type `PaginatedInput` with following keys

**Request Params**

| Key     | Description                  | Required | Default |
| ------- | ---------------------------- | -------- | ------- |
| `page`  | Number of page that you want | false    | 1       |
| `limit` | Number of rows that you want | false    | 10      |

**Sample Query**

```graphql
query {
  _verification_requests(params: { limit: 10, page: 2 }) {
    pagination {
      limit
      offset
      page
    }
    verification_requests {
      id
      token
      email
      expires
      identifier
    }
  }
}
```

### Access Control

#### `_revoke_access`

Mutation to revoke access of a given user. This mutation is only allowed for super admins. It accepts `params` of type `UpdateAccessInput` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key       | Description                              | Required |
| --------- | ---------------------------------------- | -------- |
| `user_id` | Id of user whose access is to be revoked | true     |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _revoke_access(params: { user_id: "test" }) {
    message
  }
}
```

#### `_enable_access`

Mutation to enable access of a given user whose access revoked earlier. This mutation is only allowed for super admins. It accepts `params` of type `UpdateAccessInput` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key       | Description                              | Required |
| --------- | ---------------------------------------- | -------- |
| `user_id` | Id of user whose access is to be enabled | true     |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _enable_access(params: { user_id: "test" }) {
    message
  }
}
```

#### `_invite_members`

Mutation to invite members. This mutation is only allowed for super admins. It accepts `params` of type `InviteMemberInput` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key            | Description                                                                                                | Required |
| -------------- | ---------------------------------------------------------------------------------------------------------- | -------- |
| `emails`       | List of emails that needs to be invited on platform                                                        | true     |
| `redirect_uri` | URI to which user should be redirected when they click on invitation link. Defaults to authorizer app page | false    |

This mutation returns `Response` type with following keys

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _invite_members(params: { emails: ["foo@yopmail.com"] }) {
    message
  }
}
```

### Webhooks

#### `_test_endpoint`

Mutation to test webhook endpoint. This mutation is allowed for admins only. It accepts `params` of type `TestEndpointRequest` with following keys and returns `TestEndpointResponse`

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key          | Description                                                                                                                                                                                                                                                         | Required |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `event_name` | Name of event for which webhook should be called. Currently, supports `user.login`, `user.created`, `user.signup`, `user.access_revoked`, `user.access_enabled`, `user.deleted`, `user.deactivated`, `user.provisioned`, `user.deprovisioned`, `user.scim_updated`, `group.created`, `group.updated`, `group.deleted`, `user.approval_requested` ([CIBA](../enterprise/ciba)) events only. This is a unique field, means you can have one webhook for each event. | `true`   |
| `endpoint`   | Endpoint that needs to be called for a given event                                                                                                                                                                                                                  | `true`   |
| `headers`    | JSON of key, value pair which are extra HTTP headers to be sent. Default header added is `content-type: application/json`                                                                                                                                           | `false`  |

It sends following data to your webhook with `POST` method

```json
{
  "event_name": "user.login",
  "user": {},
  "auth_recipe": "basic_auth"
}
```

**Response**

| Key           | Description                                   |
| ------------- | --------------------------------------------- |
| `http_status` | HTTP status integer from the webhook endpoint |
| `response`    | JSON response sent by webhook                 |

**Sample Mutation**

```graphql
mutation {
  _test_endpoint(params: {
    event_name: "user.login",
    endpoint: "https://foo.com/webhook",
    headers: {"Authorization": "Basic test"}
  }) {
    http_status
    response
  }
}
```

#### `_add_webhook`

Mutation to add webhook. This mutation is allowed for admins only. It accepts `params` of type `AddWebhookRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key          | Description                                                                                                                                                                                                                                                         | Required |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `event_name` | Name of event for which webhook should be called. Currently, supports `user.login`, `user.created`, `user.signup`, `user.access_revoked`, `user.access_enabled`, `user.deleted`, `user.deactivated`, `user.provisioned`, `user.deprovisioned`, `user.scim_updated`, `group.created`, `group.updated`, `group.deleted`, `user.approval_requested` ([CIBA](../enterprise/ciba)) events only. This is a unique field, means you can have one webhook for each event. | `true`   |
| `endpoint`   | Endpoint that needs to be called for a given event                                                                                                                                                                                                                  | `true`   |
| `enabled`    | Boolean to state if the webhook is enabled or disabled                                                                                                                                                                                                              | `true`   |
| `headers`    | JSON of key, value pair which are extra HTTP headers to be sent. Default header added is `content-type: application/json`                                                                                                                                           | `false`  |

It sends following data to your webhook with `POST` method

```json
{
  "event_name": "user.login",
  "user": {},
  "auth_recipe": "basic_auth"
}
```

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _add_webhook(params: {
    event_name: "user.login",
    endpoint: "https://foo.com/webhook",
    enabled: true,
    headers: {"Authorization": "Basic test"}
  }) {
    message
  }
}
```

#### `_update_webhook`

Mutation to update webhook. This mutation is allowed for admins only. It accepts `params` of type `UpdateWebhookRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key          | Description                                                                                                                                                                                                                                                         | Required |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `id`         | Identifier of the webhook                                                                                                                                                                                                                                           | `true`   |
| `event_name` | Name of event for which webhook should be called. Currently, supports `user.login`, `user.created`, `user.signup`, `user.access_revoked`, `user.access_enabled`, `user.deleted`, `user.deactivated`, `user.provisioned`, `user.deprovisioned`, `user.scim_updated`, `group.created`, `group.updated`, `group.deleted`, `user.approval_requested` ([CIBA](../enterprise/ciba)) events only. This is a unique field, means you can have one webhook for each event. | `false`  |
| `endpoint`   | Endpoint that needs to be called for a given event                                                                                                                                                                                                                  | `false`  |
| `enabled`    | Boolean to state if the webhook is enabled or disabled                                                                                                                                                                                                              | `false`  |
| `headers`    | JSON of key, value pair which are extra HTTP headers to be sent. Default header added is `content-type: application/json`                                                                                                                                           | `false`  |

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _update_webhook(params: {
    id: "123-adfa-123412-asdfasda",
    event_name: "user.login",
    endpoint: "https://foo.com/webhook",
    enabled: true,
    headers: {"Authorization": "Basic test"}
  }) {
    message
  }
}
```

#### `_delete_webhook`

Mutation to delete webhook. This mutation is allowed for admins only. It accepts `params` of type `WebhookRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key  | Description               | Required |
| ---- | ------------------------- | -------- |
| `id` | Identifier of the webhook | `true`   |

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _delete_webhook(params: { id: "123-adfa-123412-asdfasda" }) {
    message
  }
}
```

#### `_webhook`

Query to get webhook by its identifier. This query is allowed for admins only. It accepts `params` of type `WebhookRequest` with following keys and returns `Webhook`

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key  | Description               | Required |
| ---- | ------------------------- | -------- |
| `id` | Identifier of the webhook | `true`   |

**Response**

| Key          | Description                                                                |
| ------------ | -------------------------------------------------------------------------- |
| `id`         | Identifier of the webhook                                                  |
| `event_name` | Event for which the webhook will be executed                               |
| `endpoint`   | Endpoint that is to be called                                              |
| `enabled`    | Boolean to know if webhook is enabled or disabled                          |
| `headers`    | JSON key, value pair object with the set of headers to be sent for webhook |
| `created_at` | Time at which the webhook entry was created                                |
| `updated_at` | Time at which the webhook entry was updated                                |

**Sample Query**

```graphql
query {
  _webhook(params: { id: "123-adfa-123412-asdfasda" }) {
    id
    event_name
  }
}
```

#### `_webhooks`

Query to get list of webhooks. This query is allowed for admins only.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

It can take optional `params` input of type `PaginatedInput` with following keys

**Request Params**

| Key     | Description                  | Required | Default |
| ------- | ---------------------------- | -------- | ------- |
| `page`  | Number of page that you want | false    | 1       |
| `limit` | Number of rows that you want | false    | 10      |

**Response**

It returns response of type `Webhooks` with following keys

| Key        | Description                                             |
| ---------- | ------------------------------------------------------- |
| pagination | object with `limit`, `page`, `offset` & `total` value   |
| webhooks   | List of webhook with params mentioned [here](#_webhook) |

**Sample Query**

```graphql
_webhooks(params: {limit: 10, page: 1}) {
  pagination {
    limit
    offset
    total
  }
  webhooks {
    id
    event_name
    endpoint
  }
}
```

#### `_webhook_logs`

Query to get list of webhook logs. This query is allowed for admins only.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

It can take optional `params` input of type `ListWebhookLogRequest` with following keys

**Request Params**

| Key          | Description                         | Required | Default                |
| ------------ | ----------------------------------- | -------- | ---------------------- |
| `pagination` | Pagination object with limit & page | false    | `{limit: 10, page: 1}` |
| `webhook_id` | Identifier for the webhook          | false    | null                   |

**Response**

It returns response of type `WebhookLogs` with following keys

| Key          | Description                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| pagination   | object with `limit`, `page`, `offset` & `total` value                                                      |
| webhook_logs | List of webhook log (`id`, `http_status`, `request`, `response`, `webhook_id`, `created_at`, `updated_at`) |

**Sample Query**

```graphql
_webhook_logs(params: {
  pagination: {
    limit: 10
  }
  webhook_id: "test"
}) {
  pagination {
    limit
    offset
    total
  }
  webhook_logs {
    id
    http_status
    request
    response
    webhook_id
  }
}
```

### Email Templates

#### `_add_email_template`

Mutation to add email template that will be used while sending emails. This mutation is allowed for admins only. It accepts `params` of type `AddEmailTemplateRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key          | Description                                                                                                                                                                                                                                  | Required |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `event_name` | Name of event for which email template should be called. Currently, supports `basic_auth_signup`, `magic_link_login`, `update_email`, `forgot_password` events only. This is a unique field, means you can have one template for each event. | `true`   |
| `subject`    | Subject line for the email                                                                                                                                                                                                                   | `true`   |
| `template`   | HTML template that will be used while sending emails                                                                                                                                                                                         | `true`   |

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _add_email_template(
    params: { event_name: "basic_auth_signup", subject: "Welcome!", template: "hello world" }
  ) {
    message
  }
}
```

#### `_update_email_template`

Mutation to update email template. This mutation is allowed for admins only. It accepts `params` of type `UpdateEmailTemplateRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key          | Description                                                                                                                                                                                                                                  | Required |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `id`         | Identifier of the email template                                                                                                                                                                                                             | `true`   |
| `event_name` | Name of event for which email template should be called. Currently, supports `basic_auth_signup`, `magic_link_login`, `update_email`, `forgot_password` events only. This is a unique field, means you can have one template for each event. | `false`  |
| `subject`    | Subject line for the email                                                                                                                                                                                                                   | `false`  |
| `template`   | HTML template that will be used while sending emails                                                                                                                                                                                         | `false`  |

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _update_email_template(
    params: {
      id: "123-adfa-123412-asdfasda"
      event_name: "update_email"
      template: "Welcome back!"
    }
  ) {
    message
  }
}
```

#### `_delete_email_template`

Mutation to delete email template. This mutation is allowed for admins only. It accepts `params` of type `DeleteEmailTemplateRequest` with following keys

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

**Request Params**

| Key  | Description                      | Required |
| ---- | -------------------------------- | -------- |
| `id` | Identifier of the email template | `true`   |

**Response**

| Key       | Description                         |
| --------- | ----------------------------------- |
| `message` | Success / Error message from server |

**Sample Mutation**

```graphql
mutation {
  _delete_email_template(params: { id: "123-adfa-123412-asdfasda" }) {
    message
  }
}
```

#### `_email_templates`

Query to get list of email templates. This query is allowed for admins only.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

It can take optional `params` input of type `PaginatedInput` with following keys

**Request Params**

| Key     | Description                  | Required | Default |
| ------- | ---------------------------- | -------- | ------- |
| `page`  | Number of page that you want | false    | 1       |
| `limit` | Number of rows that you want | false    | 10      |

**Response**

It returns response of type `EmailTemplates` with following keys

| Key             | Description                                           |
| --------------- | ----------------------------------------------------- |
| pagination      | object with `limit`, `page`, `offset` & `total` value |
| email_templates | List of email template                                |

**Sample Query**

```graphql
_email_templates(params: {limit: 10, page: 1}) {
  pagination {
    limit
    offset
    total
  }
  email_templates {
    id
    template
    event_name
    created_at
    updated_at
  }
}
```

### Audit Logs

#### `_audit_logs`

Query to get a paginated list of audit log entries. This query is allowed for admins only.

> Note: the super admin query can be access via special header with super admin secret (this is set via ENV) or `authorizer-admin` as http only cookie.

It can take optional `params` input with pagination and filtering options.

**Request Params**

| Key              | Description                        | Required | Default |
| ---------------- | ----------------------------------- | -------- | ------- |
| `page`           | Number of page that you want        | false    | 1       |
| `limit`          | Number of rows that you want        | false    | 10      |
| `actor_id`       | Filter by actor ID                  | false    | null    |
| `action`         | Filter by action                    | false    | null    |
| `resource_type`  | Filter by resource type             | false    | null    |
| `resource_id`    | Filter by resource id               | false    | null    |
| `from_timestamp` | Filter entries at/after this Unix timestamp | false | null |
| `to_timestamp`   | Filter entries at/before this Unix timestamp | false | null |

Filters combine with AND. Every filter above is applied by every supported
database backend.

> **Before v2.4.2** ([#802](https://github.com/authorizerdev/authorizer/pull/802)),
> CassandraDB/ScyllaDB and Couchbase applied only `actor_id` and `action`. The
> other four filters were accepted and **silently ignored**, so a query narrowed
> to one resource or one time window returned unfiltered rows, with no error to
> indicate it. On ScyllaDB, combining two filters failed outright. If you are
> upgrading from an earlier version on one of those backends, expect result
> counts and `pagination.total` to drop: the filters now do what this table
> always said they did.
> See [Databases](./databases) for the index-backfill caveat on those backends.

**Sample Query**

```graphql
query {
  _audit_logs(params: {
    pagination: { limit: 10, page: 1 },
    actor_id: "user-123"
  }) {
    pagination {
      limit
      offset
      page
      total
    }
    audit_logs {
      id
      actor_id
      action
      resource_type
      resource_id
      created_at
    }
  }
}
```

### Authorization (FGA)

Manage the embedded FGA (ReBAC) engine: the authorization model and the relationship tuples. All require super-admin authentication (cookie or `X-Authorizer-Admin-Secret`). All admin authorization operations are namespaced with the `_fga_` prefix. See [Authorization (FGA)](./authorization) for the conceptual model.

#### `_fga_write_model`

Install a new authorization-model version from an FGA DSL string and make it active. Models are append-only — earlier versions are retained. Returns `FgaModel` `{ id, dsl }`.

```graphql
mutation {
  _fga_write_model(params: {
    dsl: """
      model
        schema 1.1
      type user
      type document
        relations
          define viewer: [user]
          define editor: [user]
    """
  }) {
    id
    dsl
  }
}
```

#### `_fga_get_model`

Read the current authorization model. Returns `FgaModel` `{ id, dsl }`.

```graphql
query {
  _fga_get_model {
    id
    dsl
  }
}
```

#### `_fga_write_tuples`

Write relationship tuples. Returns `Response` `{ message }`.

Input `params.tuples` is `[FgaTupleInput!]!`, each `{ user: String!, relation: String!, object: String! }`.

```graphql
mutation {
  _fga_write_tuples(params: {
    tuples: [
      { user: "user:1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed", relation: "viewer", object: "document:1" }
    ]
  }) {
    message
  }
}
```

#### `_fga_delete_tuples`

Delete relationship tuples. Same input shape as `_fga_write_tuples`. Returns `Response` `{ message }`.

```graphql
mutation {
  _fga_delete_tuples(params: {
    tuples: [
      { user: "user:1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed", relation: "viewer", object: "document:1" }
    ]
  }) {
    message
  }
}
```

#### `_fga_read_tuples`

Read stored tuples with pagination and optional filters. Any empty filter field acts as a wildcard for that position. Returns `FgaTuples` `{ tuples { user relation object }, continuation_token }` — `continuation_token` is empty when the result set is exhausted.

Input `params` (`FgaReadTuplesInput`):

| Key                  | Description                                       | Required |
| -------------------- | ------------------------------------------------ | -------- |
| `user`               | Filter by subject (e.g. `user:1b9d…`). Empty = any user. | `false`  |
| `relation`           | Filter by relation (e.g. `viewer`). Empty = any relation. | `false`  |
| `object`             | Filter by object (e.g. `document:1`). Empty = any object. | `false`  |
| `page_size`          | Maximum number of tuples to return.              | `false`  |
| `continuation_token` | Token from a previous response to fetch the next page. | `false`  |

```graphql
query {
  _fga_read_tuples(params: { object: "document:1", page_size: 50 }) {
    tuples {
      user
      relation
      object
    }
    continuation_token
  }
}
```

#### `_fga_list_users`

List the users that have a given relation on an object (admin only — reveals the access graph). Returns `{ users }` — fully-qualified user ids (e.g. `"user:1b9d…"`).

Input `params` (`FgaListUsersInput`):

| Key         | Description                                            | Required |
| ----------- | ------------------------------------------------------ | -------- |
| `object`    | Object to inspect (e.g. `document:1`).                 | `true`   |
| `relation`  | Relation to resolve (e.g. `viewer`).                   | `true`   |
| `user_type` | Type of subjects to enumerate (e.g. `user`).           | `true`   |

```graphql
query {
  _fga_list_users(params: {
    object: "document:1",
    relation: "viewer",
    user_type: "user"
  }) {
    users
  }
}
```

#### `_fga_expand`

Expand the relationship/userset tree for a relation on an object (admin only — reveals the access graph). Useful for debugging how access is derived. Returns `{ tree }` — the [OpenFGA](https://openfga.dev) userset tree serialized as a JSON string.

Input `params` (`FgaExpandInput`): `{ relation: String!, object: String! }`.

```graphql
query {
  _fga_expand(params: {
    relation: "viewer",
    object: "document:1"
  }) {
    tree
  }
}
```

#### `_fga_reset`

Delete the authorization model, all of its versions, and all tuples. Returns `Response` `{ message }`. The operation is refused while any tuple still exists, so delete tuples first.

```graphql
mutation {
  _fga_reset {
    message
  }
}
```
