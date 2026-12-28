---
sidebar_position: 6
sidebar_label: Python
title: "Python and FastAPI Authentication Quickstart"
description: "Protect a FastAPI app with Authorizer: an async dependency that validates access tokens with the official Python SDK. Complete code."
---

# Protect a Python API

This guide protects a FastAPI endpoint with the official SDK, `authorizer-py`. A dependency asks Authorizer whether each token is valid, and rejects the request if it cannot get an answer.

You need Docker and Python 3.9 or later.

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
pip install authorizer-py fastapi uvicorn
```

```python title="main.py"
import os
from typing import Optional

from authorizer import AsyncAuthorizerClient, TokenType, ValidateJWTTokenRequest
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

client = AsyncAuthorizerClient(
    client_id=os.environ.get("CLIENT_ID", "123456"),
    authorizer_url=os.environ.get("AUTHORIZER_URL", "http://localhost:8080"),
)
bearer = HTTPBearer(auto_error=False)
app = FastAPI()


async def current_user(cred: Optional[HTTPAuthorizationCredentials] = Depends(bearer)) -> dict:
    if cred is None:
        raise HTTPException(401, "unauthorized")
    try:
        res = await client.validate_jwt_token(
            ValidateJWTTokenRequest(token=cred.credentials, token_type=TokenType.ACCESS_TOKEN)
        )
    except Exception:  # fail closed
        raise HTTPException(401, "unauthorized")
    if not res.is_valid:
        raise HTTPException(401, "unauthorized")
    return res.claims


@app.get("/me")
async def me(user: dict = Depends(current_user)):
    return {"id": user["sub"], "roles": user["roles"]}
```

## 3. Try it

```bash
uvicorn main:app --port 3004
```

Sign up once at `http://localhost:8080/app` and finish or skip the MFA offer. Then get a token from the API:

```bash
TOKEN=$(curl -s http://localhost:8080/graphql \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:8080' \
  -d '{"query":"mutation { login(params: { email: \"you@example.com\", password: \"your-password\" }) { access_token } }"}' \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['data']['login']['access_token'])")

curl -i http://localhost:3004/me                                      # 401
curl -i http://localhost:3004/me -H "Authorization: Bearer $TOKEN"    # 200
```

If you enrolled in MFA, `access_token` is empty until the second factor is verified. Use a [frontend quickstart](./react) to get a token that way.

## Next steps

- [Check permissions from Python](../sdks/authorizer-python/fga)
- [Python SDK reference](../sdks/authorizer-python)
- [Permission-aware retrieval for RAG](../core/authorization#permission-aware-retrieval-rag--ai-agents)
