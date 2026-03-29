# PassShieldPro

PassShieldPro is a modern password manager built with Next.js, React, Prisma, PostgreSQL, and NextAuth. It combines account authentication with a separate master-password-based vault model so sensitive credential fields are encrypted in the browser before they are stored.

## Highlights

- Browser-side encryption for usernames, passwords, and hints
- Separate login password and vault master password flow
- Built-in password generator
- Recovery-key-based vault rewrap flow
- Searchable vault metadata with encrypted secret storage
- App Router metadata, sitemap, robots, manifest, and Open Graph support

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Prisma
- PostgreSQL
- NextAuth
- Tailwind CSS 4

## Security Model

PassShieldPro separates authentication from vault decryption:

- The login password is used for account authentication.
- The master password is used in the browser to derive a wrapping key.
- A generated vault key encrypts sensitive credential fields.
- The server stores encrypted payloads and wrapped vault-key material, not plaintext secrets.

This design keeps the application closer to a real password-vault workflow than a standard CRUD app.

## Features

- Account registration and sign-in
- Email-code-based forgot-password recovery
- Master password setup flow
- Secure credential creation, editing, viewing, and deletion
- Password reveal/copy activity logging
- Password age tracking and rotation prompts
- Password generator page for standalone use or vault workflows
- Security settings for login password changes, master-password rewrap, and recovery-key regeneration

## Project Structure

```text
src/
  app/                 App Router pages, metadata routes, and layouts
  components/          UI components for auth, layout, theme, and vault flows
  lib/                 Shared utilities, crypto helpers, validation, SEO helpers
  server/              Server-side auth, data access, and actions
  types/               Shared TypeScript types
prisma/
  schema.prisma        Database schema
.gitignore             Git ignore rules for local, build, cache, and secret files
```

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL

## Environment Variables

Create a `.env` file using `.env.example`.

Required values:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/passwordmanager?schema=public"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3001"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="smtp-user"
SMTP_PASS="smtp-password"
SMTP_FROM="PassShieldPro <no-reply@example.com>"
```

Notes:

- `NEXTAUTH_SECRET` should be a long random production secret.
- `NEXTAUTH_URL` should match the deployed auth origin.
- `NEXT_PUBLIC_APP_URL` is used for canonical URLs, sitemap, robots, and Open Graph metadata.
- SMTP settings power forgot-password email delivery.
- In local development without SMTP configured, the reset code is logged and shown in the forgot-password screen to keep testing unblocked.
- `.env.example` is committed as the safe template, while `.env` and other local env files are ignored by `.gitignore`.

## Local Development

Install dependencies:

```bash
npm install
```

Generate the Prisma client:

```bash
npm run prisma:generate
```

Run database migrations:

```bash
npm run prisma:migrate
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run prisma:generate
npm run prisma:migrate
```

## Production Readiness

The application includes:

- route-level metadata for public and private pages
- `robots.txt` and `sitemap.xml`
- web app manifest
- generated Open Graph image
- canonical metadata support
- strict React mode
- disabled `X-Powered-By` header

## SEO

The public marketing routes are optimized for search visibility using:

- semantic titles and descriptions
- keyword-oriented metadata
- structured data on the homepage
- canonical URLs
- Open Graph and Twitter cards
- crawl controls that keep private vault pages out of search indexes

Private routes such as `/vault`, `/settings/security`, `/login`, and `/register` are marked `noindex` where appropriate.

## Deployment Checklist

Before deploying:

1. Provision a production PostgreSQL database.
2. Set a strong `NEXTAUTH_SECRET`.
3. Set `NEXTAUTH_URL` to the production auth URL.
4. Set `NEXT_PUBLIC_APP_URL` to the canonical production domain.
5. Run Prisma migrations against production.
6. Build the app with `npm run build`.
7. Verify `robots.txt`, `sitemap.xml`, and Open Graph metadata on the deployed domain.

## Operational Notes

- The app currently stores vault state in client memory for the active tab.
- Sensitive routes depend on authenticated server-side redirects.
- Search indexing should only target public, non-sensitive routes.
- For true production hardening, session invalidation, audit depth, rate limiting, monitoring, backups, and security reviews should be part of the deployment plan.

## Future Improvements

- stronger session revocation after password changes
- rate limiting and abuse protection for auth endpoints
- automated test coverage for auth, vault, and crypto flows
- background jobs and observability integrations
- team and multi-device vault capabilities

## License

This project build and developed for personal use and for learning purpose. This project currently has no explicit license. Will add one before if this app go public distribution.
