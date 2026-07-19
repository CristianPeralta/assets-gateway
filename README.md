# assets-gateway

Cloudflare Worker that serves assets from an R2 bucket over a custom domain.

- Files without a protected extension are served publicly (no token needed).
- Protected extensions require a valid `?k=<ASSET_TOKEN>` query param, otherwise `403`.
- Missing objects return `404`.

## Setup

```bash
cp wrangler.toml.example wrangler.toml
```

Fill in `account_id`, the route `pattern`/`zone_id`, and `bucket_name` for your own
Cloudflare account and R2 bucket.

Set the access token as a secret (never committed):

```bash
wrangler secret put ASSET_TOKEN
```

Deploy:

```bash
wrangler deploy
```
