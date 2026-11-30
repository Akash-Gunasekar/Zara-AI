# Zara

Zara is an open source, self-hosted AI teammate platform: persistent bots with memory, routines,
group chats, computer/browser use, pages, voice and thousands of app integrations. This is a
payment-free fork of [elie222/rakazo](https://github.com/elie222/rakazo) (Apache-2.0), rebranded as
**Zara**. No Stripe, no paywall, no credits: billing stays permanently off unless you set Stripe
keys yourself, and none are required.

## Android app (download)

**[Download zara.apk](https://github.com/Akash-Gunasekar/Zara-AI/releases/download/android-latest/zara.apk)**
(built by GitHub Actions; see the [Actions tab](https://github.com/Akash-Gunasekar/Zara-AI/actions)
if the file is not there yet).

1. Open the link on your phone and allow installs from your browser when Android asks.
2. Open Zara and enter your Zara server URL (the app is a client of a Zara server).
3. Sign in, then connect a model (below).

## Run the server

**Vercel can't host it.** The Zara server is a long-running Node API plus a background worker that
needs Postgres and a persistent disk (and Docker for bot computers). Vercel is serverless with no
persistent disk or long-lived workers, so it only fits a static web frontend. Use one of:

- **Render** (one-click blueprint `render.yaml`, Postgres + disk included) or **Railway**
  (`railway.json`). Both pull the `ghcr.io/akash-gunasekar/zara-ai/app` image built by the
  `server-image` workflow (make the GHCR package public after the first build).
- Any VPS with Docker (below).

The mobile app talks to the Zara server (API, worker, Postgres, Docker computers). On a machine with
Docker:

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

Apache-2.0. Derived from Rakazo by its contributors; see `LICENSE` and `NOTICE`. Changes: rebrand to
Zara, default bot named Zara, new dinosaur icon, Stripe permanently disabled in the server (env keys are ignored), upstream Expo/OTA project detached, self-contained Android build, own GHCR server images.
