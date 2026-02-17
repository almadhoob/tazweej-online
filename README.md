# Tazweej Online

Tazweej Online is a Shariah-compliant, non-profit, privacy-first matchmaking platform. It centers privacy, mediated communication, and Shariah-compliant workflows for serious marriage proposals. The platform is designed to comply with Islamic principles, and it is licensed as an open-source Waqf for the benefit of Muslims worldwide.

## MVP Highlights

- No public directory of seekers.
- Seekers register themselves and choose a matchmaker.
- Matchmakers mediate proposals and consent steps.
- Shariah-aware validation for different marriage types.
- Wali (Islamic legal guardian) involvement where required.

## Tech Stack

- Vike + Vue + Vite
- Hono + Telefunc
- Auth.js (credentials provider stub)
- Drizzle ORM + Cloudflare D1
- TailwindCSS + daisyUI

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Configure secrets:

```bash
export AUTH_SECRET="replace-with-strong-secret"
```

3. Create a D1 database (Cloudflare):

```bash
npm run wrangler d1 create tazweej-database
```

4. Generate Drizzle migrations and apply them locally:

```bash
npm run drizzle:generate
npm run drizzle:migrate
```

5. Generate Cloudflare types:

```bash
npm run generate-types
```

6. Start the dev server:

```bash
npm run dev
```

## Deployment

```bash
npm run deploy
```

Make sure `wrangler.jsonc` has your actual D1 `database_id` and that you have run migrations in the target
environment.

## Authentication

The MVP uses an Auth.js credentials provider stub for development. Replace this with a production provider before
launch.

## License

Copyright (C) 2026 Tazweej Online Team

Licensed under the GNU Affero General Public License v3.0 (AGPL-3.0-only). See `LICENSE`.
