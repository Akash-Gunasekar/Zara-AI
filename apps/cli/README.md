# Zara CLI

Chat with your [Zara](https://github.com/akash-gunasekar/zara-ai) bots and delegate tasks from a terminal or script.

## Install

Requires Node.js 24 or later.

```sh
npm install --global @zara/cli
```

## Connect to Zara

In Zara, open **Settings → API keys** and create a key. Run `zara login`
and enter your Zara server URL and API key when prompted.

```sh
zara login
zara bots
```

## Chat and delegate tasks

Use a bot's exact name or the ID shown by `zara bots`. The examples use a bot
named `Research`.

```sh
zara chat Research "Summarize this week's release notes"
zara task create Research "Compare these three vendors and report back"
zara task get TASK_ID
zara task wait TASK_ID
zara task send TASK_ID "Include pricing in the comparison"
```

Replace `TASK_ID` with the ID printed by `zara task create`. Add `--wait` to
`task create` or `task send` to wait in the same command. Add `--json` to bot,
chat, or task commands for machine-readable output. For scripts, set
`ZARA_URL` and `ZARA_API_KEY` to override the saved login.

Run `zara --help` for command options. See the
[Zara API documentation](https://github.com/akash-gunasekar/zara-ai/blob/main/docs/bot-api.md)
for more on authentication, tasks, and callbacks.
