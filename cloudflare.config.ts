import { bindings, defineConfig } from "cf/config"

import * as entrypoint from "./workers/app" with { type: "cf-worker" }

/**
 * Vite plugin v2 的 Worker 配置。数据库名与 ID 保持与旧 wrangler.jsonc
 * 一致；迁移文件仍放在 drizzle/，由 `cf d1 migrations apply --dir drizzle` 应用。
 */
export default defineConfig({
  worker: {
    name: "unpaste",
    compatibilityDate: "2026-10-01",
    entrypoint,
    env: {
      GITHUB_CLIENT_ID: bindings.text("Ov23liBW5hrVJ1RCDIR3"),
      DB: bindings.d1({
        name: "unpaste-db",
        id: "3d99a0e3-2d8d-4c6e-ada4-4dceec8cf8f7"
      })
    },
    observability: { enabled: true }
  }
})
