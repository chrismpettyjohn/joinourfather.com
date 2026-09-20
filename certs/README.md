# TLS certificates

The production nginx mounts this folder read-only and serves HTTPS on 443 from it.
Cloudflare hands out an "Origin Server" certificate for exactly this: generate one
in Cloudflare dashboard > SSL/TLS > Origin Server > Create Certificate, and save the
two files it downloads here.

Expected files:

- `cert.pem` - the certificate (Cloudflare exports it as `cert.pem`)
- `key.pem`  - the private key (Cloudflare exports it as `key.pem`)

Both must be present. If either is missing, `bun run prod:up` mints a self-signed
stand-in so the stack boots locally; replace it with the Cloudflare cert before
pointing a domain at this server. With the real origin certificate, set Cloudflare
SSL/TLS mode to **Full (strict)**.

This folder is gitignored - the private key must never be committed.