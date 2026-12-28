---
sidebar_position: 5
sidebar_label: Go
title: "Go Authentication Quickstart"
description: "Protect a Go HTTP API with Authorizer: middleware that validates access tokens with the official Go SDK and fails closed. Complete code."
---

# Protect a Go API

This guide adds authentication middleware to a Go `net/http` server with the official SDK, `authorizer-go`. The middleware asks Authorizer whether each token is valid, and rejects the request if it cannot get an answer.

You need Docker and Go 1.25.5 or later, which the SDK requires.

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

## 2. Write the server

```bash
go mod init example.com/api
go get github.com/authorizerdev/authorizer-go/v2
```

```go title="main.go"
package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strings"

	authorizer "github.com/authorizerdev/authorizer-go/v2"
)

func requireAuth(client *authorizer.AuthorizerClient, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		res, err := client.ValidateJWTToken(&authorizer.ValidateJWTTokenRequest{
			TokenType: authorizer.TokenTypeAccessToken,
			Token:     token,
		})
		if err != nil || !res.IsValid { // fail closed
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		next(w, r)
	}
}

func main() {
	client, err := authorizer.NewAuthorizerClient("123456", "http://localhost:8080", "", nil)
	if err != nil {
		log.Fatal(err)
	}
	http.HandleFunc("GET /me", requireAuth(client, func(w http.ResponseWriter, r *http.Request) {
		profile, err := client.GetProfile(map[string]string{
			"Authorization": r.Header.Get("Authorization"),
		})
		if err != nil {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		json.NewEncoder(w).Encode(map[string]any{"id": profile.ID, "email": profile.Email})
	}))
	log.Fatal(http.ListenAndServe(":3003", nil))
}
```

## 3. Try it

```bash
go run .
```

Sign up once at `http://localhost:8080/app` and finish or skip the MFA offer. Then get a token from the API:

```bash
TOKEN=$(curl -s http://localhost:8080/graphql \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:8080' \
  -d '{"query":"mutation { login(params: { email: \"you@example.com\", password: \"your-password\" }) { access_token } }"}' \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['data']['login']['access_token'])")

curl -i http://localhost:3003/me                                      # 401
curl -i http://localhost:3003/me -H "Authorization: Bearer $TOKEN"    # 200
```

If you enrolled in MFA, `access_token` is empty until the second factor is verified. Use a [frontend quickstart](./react) to get a token that way.

## Next steps

- [Check permissions per document or record](../core/fga-guide)
- [Go SDK reference](../sdks/authorizer-go)
- [Service-to-service tokens](../core/client-registry)
