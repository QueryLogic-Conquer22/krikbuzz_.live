# Architecture
    Browser --REST--> Express --> MongoDB (users, balls, predictions, chat)
    Browser <--WebSocket /ws-- Hub <-- Simulator (1 ball / 2.5 s)
                                   \--> Gemini (commentary, moderation, question topic)

## Data model
balls {_id: seq, game, innings, over, batter, bowler, runs, extra, wicket, score}
users {_id: email, name, role, password(scrypt)}; predictions {_id: user|game|innings|over, bucket, points}

## Key points
- Reconnect: client sends last seq; server replays newer balls and only then marks the socket live.
- No invented stats: the LLM only picks a topic; code computes every number from stored balls.
- At 100,000 fans the single Node process fan-out breaks first. With REDIS_URL, several instances share balls and chat over pub/sub; only one simulates.

## Trade-offs
In-memory ball buffer per instance: fast replay; rate limits are not shared between instances. Chat history is stored but not replayed.
