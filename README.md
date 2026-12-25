# OpenCode Quota

A TUI-only plugin for OpenCode V2 that shows `quota XX%` in the bottom-right corner. The number is the percentage **remaining** in the tighter of your 5-hour and weekly Codex subscription windows. If your plan reports only one window, it shows that one. `quota —` means the data isn't available.

## Install

1. Clone this repository and make sure `codex` is on your PATH. Run `codex login status` to check that the CLI is signed into the ChatGPT account you want to monitor.
2. Add the absolute path of the checkout to the `plugins` array in `~/.config/opencode/cli.json` (or `$XDG_CONFIG_HOME/opencode/cli.json`). Keep any existing entries:

   ```json
   {
     "$schema": "https://opencode.ai/v2/cli.json",
     "plugins": ["/absolute/path/to/opencode-quota"]
   }
   ```

The plugin refreshes on startup and every two minutes. It calls Codex's `account/rateLimits/read` through the local Codex app server; it does not read your credentials or send model prompts. It reports the **local Codex CLI account**, even if OpenCode connects to a remote server or uses a different account. It does not report OpenAI API-key limits.

Run `npm test` (Node.js 20+) to test the quota calculation.
