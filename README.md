# Common Room

A real-time group chat with per-user rate limiting, built with React and Socket.IO.

- **Live demo:** https://chat-app-phi-snowy-41.vercel.app
- **Note:** the backend runs on a free Render instance that sleeps when idle, so the first visit can take up to a minute to connect.

## Features

- Real-time messaging over WebSockets (Socket.IO)
- Join with just a name (no login)
- Session restore: reload the page and you are back in the chat with recent messages
- Per-user rate limiting using a token bucket (5 messages burst, then 3 per second)
- `/clear` command to wipe the chat history for everyone
- Join/leave notices, a connection status indicator and friendly error messages

## Tech stack
| Frontend | React (Vite), hosted on Vercel |
| Backend | Node.js + Socket.IO, hosted on Render |
| State | In memory (no database) |

## Run locally

Requires Node.js 18+.

```bash
# backend (port 8080)
cd backend
npm install
npm run dev        # or: npm start

# frontend (port 5173), in a second terminal
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in two tabs with different names.

### Environment variables

| Where | Variable | Purpose | Default |
| - - - |  - -  -  | -  -  - |  - - -  |
| backend | `PORT` | Port to listen on | `8080` |
| backend | `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS, comma-separated, no trailing slash | `http://localhost:5173` |
| frontend | `VITE_SERVER_URL` | Backend URL (set at build time) | `http://localhost:8080` |



## Design decisions

- **Socket.IO over raw WebSockets:** built-in reconnection, named events and clean middleware for validating a connection before it is accepted.
- **Token bucket rate limiter:** allows short natural bursts while capping the sustained rate. Tokens are refilled lazily (computed from elapsed time on each message), so there are no timers per user. The limiter is a standalone module with no socket code in it, so it is easy to test or swap.
- **Identity comes from the socket, never the message:** the server stores the name at connection time and uses it for every message, so one user cannot impersonate another.
- **Server-side validation:** messages are trimmed, length-capped and ignored if empty; rate-limited messages are never stored or broadcast.
- **Server-owned history:** the last 50 messages are kept on the server and sent to anyone who connects, so reloading restores the conversation.

## Assumptions

- One shared room, maximum 10 users at a time
- No authentication, identity is just a unique display name
- Chat history lives in server memory: it lasts while the server is running and is lost on restart or redeploy
- Anyone can run `/clear`

## Limitations and what I would do next

- **In-memory state:** history and rate-limit buckets are lost on restart, and a single instance cannot scale horizontally. Next: Redis for shared state, plus a database for history.
- **Rate limit is per name:** joining under a different name gets a fresh bucket. Next: limit by authenticated account or IP as well.
- **No auth:** names can be taken by anyone, and `/clear` is open to everyone. Next: authenticate during the socket handshake (for example with a JWT) and restrict `/clear`.
- **No delivery guarantees:** a message sent as the connection drops can be lost. Next: acknowledgements and retries.
- **Cold starts:** the free hosting tier sleeps when idle.
