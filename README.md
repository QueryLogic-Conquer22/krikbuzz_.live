# Krikbuzz Live
Run: `npm install && npm start`, open http://localhost:3000. Tests: `npm test`. Env vars: `.env.example`.
Test login (fan): fan@test.com / password123. Admin is created from ADMIN_EMAIL / ADMIN_PASSWORD.

## Feature status
Built: M1-M7, G1 (Redis pub/sub; run one instance with SIMULATE=true, others false), G2 (innings summary), voice Ask, offline PWA scorecard. Without GEMINI_API_KEY, commentary and moderation use simple fallbacks.
Not built: push notifications. Redis setup and load on the live link are not yet tested. Chat rate limit is per instance.

## AI usage log
Claude (Anthropic) generated the first version of the code, tests and docs.
TODO (author): list what you changed, tested and fixed yourself.
