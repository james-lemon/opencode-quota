import { spawn } from "node:child_process"
import { homedir } from "node:os"
import { createInterface } from "node:readline"

const quotaWindows = new Set([5 * 60, 7 * 24 * 60])

export function remainingQuota(result) {
  const main = result?.rateLimits
  const bucket = result?.rateLimitsByLimitId?.codex ??
    (main?.limitId == null || main.limitId === "codex" ? main : undefined)
  const windows = [bucket?.primary, bucket?.secondary]
    .filter((window) => quotaWindows.has(window?.windowDurationMins) && Number.isFinite(window.usedPercent))
  if (windows.length === 0) return undefined

  const used = Math.max(...windows.map((window) => window.usedPercent))
  return Math.floor(Math.max(0, Math.min(100, 100 - used)))
}

export function readCodexQuota(signal) {
  const cancel = AbortSignal.any([signal, AbortSignal.timeout(10_000)])
  cancel.throwIfAborted()

  return new Promise((resolve, reject) => {
    // Use the official Codex client and its existing login. Never read its credentials
    // or start a model turn. Run outside the OpenCode project directory.
    const child = spawn("codex", ["app-server", "--listen", "stdio://"], {
      cwd: homedir(),
      stdio: ["pipe", "pipe", "ignore"],
      windowsHide: true,
    })
    const lines = createInterface({ input: child.stdout })
    let finished = false

    function finish(error, quota) {
      if (finished) return
      finished = true
      cancel.removeEventListener("abort", onAbort)
      lines.close()
      child.stdin.destroy()
      child.kill()
      if (error) reject(error)
      else resolve(quota)
    }

    const onAbort = () => finish(cancel.reason)
    const unavailable = () => finish(new Error("Codex quota unavailable"))
    const send = (message) => child.stdin.write(JSON.stringify(message) + "\n")

    cancel.addEventListener("abort", onAbort, { once: true })
    child.once("error", unavailable)
    child.once("close", unavailable)
    child.stdin.on("error", unavailable)
    lines.on("error", unavailable)
    lines.on("line", (line) => {
      if (finished) return
      let message
      try {
        message = JSON.parse(line)
      } catch {
        return
      }
      if (message?.id === 0) {
        if (!message.result || message.error) return unavailable()
        send({ method: "initialized", params: {} })
        send({ method: "account/rateLimits/read", id: 1 })
      } else if (message?.id === 1) {
        if (!message.result || message.error) return unavailable()
        finish(undefined, remainingQuota(message.result))
      }
    })
    send({
      method: "initialize",
      id: 0,
      params: { clientInfo: { name: "opencode_quota", title: "OpenCode Quota", version: "0.1.0" } },
    })
  })
}
