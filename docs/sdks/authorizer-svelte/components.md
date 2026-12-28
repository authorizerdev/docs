---
sidebar_position: 2
title: "Svelte Login Components"
sidebar_label: "Components"
description: "Svelte components from @authorizerdev/authorizer-svelte for login, signup, magic link, social login and password reset."
---

# Svelte Login Components

`@authorizerdev/authorizer-svelte` exports the few components that you can use in your svelte application. This will help you build authentication and authorization faster for your application.

## Table of contents

- [`AuthorizerProvider`](#authorizerprovider)
- [`Authorizer`](#authorizer)
- [`AuthorizerSignup`](#authorizersignup)
- [`AuthorizerBasicAuthLogin`](#authorizerbasicauthlogin)
- [`AuthorizerMagicLinkLogin`](#authorizermagiclinklogin)
- [`AuthorizerSocialLogin`](#authorizersociallogin)
- [`AuthorizerForgotPassword`](#authorizerforgotpassword)
- [`AuthorizerResetPassword`](#authorizerresetpassword)
- [`AuthorizerVerifyOtp`](#authorizerverifyotp)

## `AuthorizerProvider`

`AuthorizerProvider` is the container component that wraps all the Authorizer components. It binds the backend configuration in the app and renders various views accordingly. It exposes global context store called `authorizerContext` which you can subscribe to in your application

### Props

- `config`: Object to configure the `authorizer` backend URL, redirect URL and client id. It accepts JSON object with following keys

| Key             | Type     | Description                                                                                                                 | Required |
| --------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------| -------- |
| `authorizerURL` | `string` | Authorizer backend URL                                                                                                      | `true`   |
| `redirectURL`   | `string` | Frontend application URL or the page where you want to redirect user post login. Default value is `window.location.origin` | `true`   |
| `client_id`     | `string` | Client ID of the application, generated from the Authorizer dashboard                                                      | `true`   |

- `onStateChangeCallback={(newState)=>{}}`: [optional] Async callback that is called whenever context state information changes.

### Sample Usage

```jsx
import { AuthorizerProvider } from '@authorizerdev/authorizer-svelte'

const App = () => {
  return (
    <AuthorizerProvider
      config={{
        authorizerURL: 'http://localhost:8080',
        redirectURL: window.location.origin,
        client_id: 'YOUR_CLIENT_ID',
      }}
      onStateChangeCallback={async (newState) => {}}
    >
      <slot />
    </AuthorizerProvider>
  )
}
```

## `Authorizer`

A core component that includes:

- social logins
- signup view
- login view
- magic link login view
- forgot password view

Pre configured component that shows various login/signup options based on the backend configurations. Make sure it is used as Child of `AuthorizerProvider`.

### Props

It has following optional props as callback events that are triggered via various user events.

- `onLogin={(loginResponse)=>{}}`: event called when login form is submitted successfully.
- `onMagicLinkLogin={(magicLinkResponse)=>{}}`: event called when magic link login form is submitted successfully.
- `onSignup={(signupResponse)=>{}}`: event called when signup form is submitted successfully.
- `onForgotPassword={(forgotPasswordResponse)={}}`: called when forgot password form is submitted successfully.
- `roles={['user']}`: [optional] list of roles to request for the logged in / signed up user.

### Sample Usage

```jsx
import { Authorizer } from '@authorizerdev/authorizer-svelte'

const LoginPage = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Login / Signup</h1>
      <br />
      <Authorizer
        onLogin={(loginResponse) => {}}
        onMagicLinkLogin={(magicLinkResponse) => {}}
        onSignup={(signupResponse) => {}}
        onForgotPassword={(forgotPasswordResponse = {})}
      />
    </>
  )
}
```

## `AuthorizerSignup`

A component to render basic authentication singup form. Make sure it is used as Child of `AuthorizerProvider`.

### Props

- `onSignup={(response)=>{}}`: event called when signup form is submitted successfully.
- `setView={(view)=>{}}`: [optional] callback used internally by `Authorizer` to switch between `Login`/`Signup`/`ForgotPassword` views. Only needed if you are composing your own view switcher.
- `urlProps={{ scope: [], redirect_uri: undefined, state: undefined }}`: [optional] object to override the OAuth `scope`, `redirect_uri` and `state` query params used for the signup request.
- `roles={['user']}`: [optional] list of roles to request for the signed up user.

### Sample Usage

```jsx
import { AuthorizerSignup } from '@authorizerdev/authorizer-svelte'

const SignupPage = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Signup</h1>
      <br />
      <AuthorizerSignup onSignup={(response) => {}} />
    </>
  )
}
```

## `AuthorizerBasicAuthLogin`

A component to render basic authentication login form. Make sure this is used as Child of `AuthorizerProvider`.

### Props

- `onLogin={(response)=>{}}`: event called when login form is submitted successfully.
- `setView={(view)=>{}}`: [optional] callback used internally by `Authorizer` to switch between `Login`/`Signup`/`ForgotPassword` views. Only needed if you are composing your own view switcher.
- `urlProps={{ scope: [], redirect_uri: undefined, state: undefined }}`: [optional] object to override the OAuth `scope`, `redirect_uri` and `state` query params used for the login request.
- `roles={['user']}`: [optional] list of roles to request for the logged in user.

### Sample Usage

```jsx
import { AuthorizerBasicAuthLogin } from '@authorizerdev/authorizer-svelte'

const LoginPage = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Login</h1>
      <br />
      <AuthorizerBasicAuthLogin onLogin={(response) => {}} />
    </>
  )
}
```

## `AuthorizerMagicLinkLogin`

A component to render magic link login form. Make sure this is used as Child of `AuthorizerProvider`.

### Props

- `onMagicLinkLogin={(response)=>{}}`: event called when magic link login form is submitted successfully.
- `urlProps={{ state: 'random-string', redirect_uri: undefined }}`: [optional] object to override the `state` and `redirect_uri` query params used for the magic link request.
- `roles={['user']}`: [optional] list of roles to request for the logged in user.

### Sample Usage

```jsx
import { AuthorizerMagicLinkLogin } from '@authorizerdev/authorizer-svelte'

const LoginPage = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Login</h1>
      <br />
      <AuthorizerMagicLinkLogin onMagicLinkLogin={(response) => {}} />
    </>
  )
}
```

## `AuthorizerSocialLogin`

A component to render list of social media login buttons based on backend configurations. Make sure this is used as Child of `AuthorizerProvider`.

### Props

- `urlProps={{ scope: [] }}`: [optional] object to override the OAuth `scope` query param sent with the social login request.
- `roles={['user']}`: [optional] list of roles to request for the logged in user.

### Sample Usage

```jsx
import { AuthorizerSocialLogin } from '@authorizerdev/authorizer-svelte'

const LoginPage = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Login / Signup</h1>
      <br />
      <AuthorizerSocialLogin />
    </>
  )
}
```

## `AuthorizerForgotPassword`

A component to render forgot password form. Make sure this is used as Child of `AuthorizerProvider`.

### Props

- `onForgotPassword={(response)=>{}}`: event called when forgot password form is submitted successfully.
- `setView={(view)=>{}}`: [optional] callback used internally by `Authorizer` to switch between `Login`/`Signup`/`ForgotPassword` views. Only needed if you are composing your own view switcher.
- `urlProps={{ state: 'random-string', redirect_uri: undefined }}`: [optional] object to override the `state` and `redirect_uri` query params used for the request.

### Sample Usage

```jsx
import { AuthorizerForgotPassword } from '@authorizerdev/authorizer-svelte'

const ForgotPasswordPage = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Forgot Password?</h1>
      <br />
      <AuthorizerForgotPassword onForgotPassword={(response) => {}} />
    </>
  )
}
```

## `AuthorizerResetPassword`

A component that can be used to reset the password. This component can be used in the page, which is configured with the backend as `RESET_PASSWORD_URL`, check [environment variables](/core/server-config) for more details. This component validates the token in the URL sent via email to the user and helps resetting the password.

### Props

It has following optional prop as callback event that is triggered on form submit.

- `onReset={(response) => {}}`: Called when reset form is submitted

### Sample Usage

```jsx
import { AuthorizerResetPassword } from '@authorizerdev/authorizer-svelte'

const ResetPassword = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Reset Password</h1>
      <br />
      <AuthorizerResetPassword onReset={(response) => {}} />
    </>
  )
}
```

## `AuthorizerVerifyOtp`

A component to render the OTP verification form. Make sure it is used as Child of `AuthorizerProvider`.

### Props

- `email="foo@bar.com"`: user email address on which the OTP was sent.

It also has following optional props.

- `onLogin={(response)=>{}}`: callback event that is triggered when the verify OTP form is submitted successfully.
- `setView={(view)=>{}}`: callback used internally by `Authorizer` to switch between `Login`/`Signup`/`ForgotPassword` views. Only needed if you are composing your own view switcher.
- `urlProps={{ state: undefined }}`: object to override the `state` query param used for the verify request.

### Sample Usage

```jsx
import { AuthorizerVerifyOtp } from '@authorizerdev/authorizer-svelte'

const VerifyOtp = () => {
  return (
    <>
      <h1 style={{ textAlign: 'center' }}>Verify OTP</h1>
      <br />
      <AuthorizerVerifyOtp email="foo@bar.com" onLogin={(response) => {}} />
    </>
  )
}
```
