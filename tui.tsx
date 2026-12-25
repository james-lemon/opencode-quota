import { Plugin } from "@opencode/plugin/tui"
import { createSignal } from "solid-js"
import { readCodexQuota } from "./quota.mjs"

const refreshMs = 120_000

export default Plugin.define({
  id: "local.opencode-quota",
  setup(context) {
    const [label, setLabel] = createSignal("quota …")
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    async function refresh() {
      try {
        const value = await readCodexQuota(controller.signal)
        if (!controller.signal.aborted) setLabel(value === undefined ? "quota —" : `quota ${value}%`)
      } catch {
        if (!controller.signal.aborted) setLabel("quota —")
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, refreshMs)
      }
    }

    const unregister = context.ui.slot({
      append: "app",
      render: () => (
        <box position="absolute" right={1} bottom={0}>
          <text fg={context.theme.text.muted} wrapMode="none">{label()}</text>
        </box>
      ),
    })

    void refresh()
    return () => {
      controller.abort()
      clearTimeout(timer)
      unregister()
    }
  },
})
