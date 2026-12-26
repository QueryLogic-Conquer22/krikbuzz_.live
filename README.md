# Krikbuzz Live 🏏

## Project Description
A real-time cricket match centre with AI. A built-in simulator plays a demo match ball by ball, and every fan sees it live. Fans can predict overs, chat and ask questions about the match.

## Features
- Sign up and log in, with fan and admin roles
- Live scoreboard and ball-by-ball feed over WebSocket, with replay of missed balls
- Over predictions and leaderboard
- Fan chat with rate limit and moderation
- AI commentary and "Ask the match" (numbers are computed from match data)
- Innings summary, voice Ask and offline scorecard

**Status:** Redis scaling is written but not tested. Push notifications are not built. The 50-client load test is not yet done.

## Technologies Used
Node.js, Express, WebSocket (ws), MongoDB, Google Gemini API, HTML, CSS, JavaScript, JSON Web Token, Redis (optional)

## Installation Steps
Needs Node.js 22 or newer.

    git clone https://github.com/QueryLogic-Conquer22/krikbuzz_.live.git
    cd krikbuzz_.live
    npm install
    cp .env.example .env

Fill in `.env`: `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. `REDIS_URL` is optional.

## How to Run

    node --env-file=.env server.js

Open http://localhost:3000. Run tests with `npm test`.

Test fan login: `fan@test.com` / `password123`

## Project Structure

    server.js        API, auth, WebSocket, AI calls
    cricket.js       simulator, scoring, stats
    store.js         MongoDB or in-memory storage
    public/          web app, manifest, service worker
    test/            tests
    ARCHITECTURE.md  diagram, data model, trade-offs

## Screenshots
| Live | Predict | Chat |
|---|---|---|
| ![Live](screenshots/live.png) | ![Predict](screenshots/predict.png) | ![Chat](screenshots/chat.png) |

## Author / Contributors
- **Radhika**: author ([QueryLogic-Conquer22](https://github.com/QueryLogic-Conquer22))

## AI Usage Log
- Claude (Anthropic) wrote the application code, tests and documentation from the problem statement.
- Radhika set up the repository, MongoDB Atlas and the Gemini API key, and ran the app in GitHub Codespaces.
