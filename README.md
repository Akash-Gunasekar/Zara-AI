# Zara

Zara is an open source, self-hosted AI teammate platform: persistent bots with memory, routines,
group chats, computer/browser use, pages, voice and thousands of app integrations. This is a
free, payment-free app: no subscriptions, no paywall, no credits. You bring your own model API key
(OpenRouter, Claude or OpenAI) and run your own server.

## Android app (download)

**[Download zara.apk](https://github.com/Akash-Gunasekar/Zara-AI/releases/download/android-latest/zara.apk)**
(built by GitHub Actions; see the [Actions tab](https://github.com/Akash-Gunasekar/Zara-AI/actions)
if the file is not there yet).

1. Open the link on your phone and allow installs from your browser when Android asks.
2. Open Zara and enter your Zara server URL (the app is a client of a Zara server).
3. Sign in, then connect a model (below).

## Run the server

The mobile app talks to a Zara server (API, worker, Postgres and Docker bot computers). Pick one:

- **Render** (one-click blueprint `render.yaml`, Postgres + disk included) or **Railway**
  (`railway.json`). Both pull the `ghcr.io/akash-gunasekar/zara-ai/app` image built by the
  `server-image` workflow (make the GHCR package public after the first build).
- Any VPS with Docker (below).

On a machine with Docker:

```bash
git clone https://github.com/Akash-Gunasekar/Zara-AI.git zara && cd zara
bash infra/compose/install-images.sh   # see docs/self-host.md for source builds
```

Put HTTPS in front of port 5173 for a phone (see `docs/self-host-production.md`), or use Tailscale.

## Models: OpenRouter, Claude, OpenAI

Set a deployment default in `.env`, or paste a key per account in **Settings → Models**:

| Provider | Variables |
| --- | --- |
| OpenRouter | `PI_DEFAULT_PROVIDER=openrouter`, `OPENROUTER_API_KEY` |
| Claude (Anthropic) | `PI_DEFAULT_PROVIDER=anthropic`, `ANTHROPIC_API_KEY` |
| OpenAI | `OPENAI_API_KEY`, then choose OpenAI in Settings → Models |

See `docs/self-host-models.md`.

## Other platforms

The repo also contains the web app, the Electron desktop app (macOS/Windows/Linux) and the iOS
build of the Expo app. Only Android has been packaged here so far.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
