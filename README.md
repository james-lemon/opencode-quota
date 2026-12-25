# OpenCode Quota

See how much of your Codex subscription quota you have left without leaving the OpenCode V2 terminal interface. The plugin adds a label like `quota 40%` to the bottom-right corner.

## Before you start

- Install [OpenCode V2](https://opencode.ai/v2/docs/#cli), the terminal version. Run `opencode --version` and check that it starts with `2` or `v2`.
- Install the [Codex CLI](https://developers.openai.com/codex/cli/#getting-started) on the same machine where you run the OpenCode terminal. Run `codex login status` to check that you're signed in with ChatGPT. If you aren't, run `codex login` and sign in with the account you want to monitor. An API key won't work for subscription quota.
- Install [Git](https://git-scm.com/install) to download the plugin. You don't need a GitHub account or to run `npm install`.

## Install

### 1. Download the plugin and copy its folder path

Run these commands in your terminal (macOS or Linux):

```sh
git clone https://github.com/james-lemon/opencode-quota.git "$HOME/opencode-quota"
cd "$HOME/opencode-quota"
pwd
```

Copy the full path printed by `pwd`. Keep the downloaded folder in place: OpenCode loads the plugin from that folder each time.

### 2. Add the plugin to OpenCode's terminal settings

Run `opencode debug paths config` to find your OpenCode settings folder (usually `~/.config/opencode` on macOS and Linux). Open `cli.json` in that folder with a text editor. If the folder or file doesn't exist, create it. Use `cli.json`, not `opencode.json`.

If `cli.json` is new, paste this example and replace `/home/you/opencode-quota` with the full folder path you copied in step 1:

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": ["/home/you/opencode-quota"]
}
```

If `cli.json` already has settings, keep them. If it already has a `"plugins"` list, add the quoted path inside the existing square brackets, with a comma between entries. If there's no `"plugins"` list, add the `"plugins"` line from the example inside the outer braces, with a comma between settings.

### 3. Check that it's working

Save the file and run `opencode` to open the full-screen terminal interface. If OpenCode is already open, it should pick up the saved change automatically; use `/reload` if needed. Look in the bottom-right corner for the quota label. `quota …` means the first check is in progress.

## What the number means

The label shows the percentage **left**, not the percentage used. For example, if you have 40% left in the 5-hour window and 85% left in the weekly window, the label shows `quota 40%`. If Codex reports only one of those windows, the plugin shows that one. The number rounds down, so `quota 0%` means less than 1% is left. `quota —` means the plugin couldn't get a quota reading.

The plugin checks on startup and every two minutes using the Codex CLI's local app server. It doesn't read your credential files or send model prompts. It shows quota for the account signed in to **the local Codex CLI**, even if OpenCode uses another account or connects to a remote server. It doesn't show OpenAI API-key limits.

## Troubleshooting

- **No quota label:** Make sure you're using the full-screen OpenCode V2 terminal interface, not the desktop app or `opencode mini`. Check that you saved valid JSON in `cli.json` and that the path points to the downloaded folder, not to an individual file.
- **`quota —`:** In the same terminal you use to launch OpenCode, run `codex --version` and `codex login status`. If `codex` isn't found, install it and make sure the command works there. If you're not signed in with ChatGPT, run `codex login`. Then use `/reload` in OpenCode or wait for the next check. If it still shows a dash, update the Codex CLI. The label stays unavailable if Codex doesn't report either supported quota window.

## Update or remove

- **Update:** Run `git -C "$HOME/opencode-quota" pull` (use your actual folder path if you installed it elsewhere), then use `/reload` in OpenCode.
- **Remove:** Delete only this plugin's path from the `"plugins"` list in `cli.json` and save the file. Then you can delete the downloaded folder.

## Run the tests (optional)

To test the quota calculation, run `npm test` from the downloaded folder with Node.js 20 or later. The tests don't require a Codex login.
