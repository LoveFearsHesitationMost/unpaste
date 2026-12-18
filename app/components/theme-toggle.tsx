"use client"

import { DesktopIcon, MoonIcon, SunIcon } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Button } from "~/components/ui/button"
import { ButtonGroup } from "~/components/ui/button-group"

/**
 * 三态主题切换：浅色 / 深色 / 跟随系统。
 * “跟随系统”不是日夜二选一的中间态，而是把控制权交回操作系统——
 * next-themes 会随 prefers-color-scheme 实时改变实际配色。
 *
 * 桌面用圆形分段按钮，移动端 Sheet 逐行展示图标与标签。
 *
 * mounted 守卫不可省：next-themes 在浏览器首次渲染时就能同步读出 localStorage
 * 里的主题，而服务端渲染只能得到 undefined。若直接用它决定 variant / aria-pressed，
 * 会触发 hydration 属性不一致（React 会保留服务端属性且不再修正），
 * 所以挂载完成后再显示选中态。
 */
const THEME_OPTIONS = [
  { value: "light", label: "浅色", Icon: SunIcon },
  { value: "dark", label: "深色", Icon: MoonIcon },
  { value: "system", label: "跟随系统", Icon: DesktopIcon }
] as const

/** 与 root.tsx 里 ThemeProvider 的 defaultTheme 保持一致。 */
const DEFAULT_THEME = "system"

export function ThemeToggle({
  orientation = "horizontal"
}: {
  orientation?: "vertical" | "horizontal"
}) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  // 从未选择过主题时 next-themes 的 theme 是 undefined，
  // 此时实际生效的是 defaultTheme，所以按 system 高亮。
  const isSelected = (value: string) =>
    mounted && (theme ?? DEFAULT_THEME) === value

  if (orientation === "vertical") {
    return (
      <div aria-label="主题" className="flex flex-col gap-1" role="group">
        {THEME_OPTIONS.map(({ value, label, Icon }) => (
          <Button
            aria-pressed={isSelected(value)}
            className="w-full justify-start gap-2"
            key={value}
            onClick={() => setTheme(value)}
            size="lg"
            variant={isSelected(value) ? "default" : "ghost"}
          >
            <Icon data-icon="inline-start" />
            {label}
          </Button>
        ))}
      </div>
    )
  }

  return (
    <ButtonGroup aria-label="主题" orientation={orientation}>
      {THEME_OPTIONS.map(({ value, label, Icon }) => (
        <Button
          aria-label={label}
          aria-pressed={isSelected(value)}
          key={value}
          onClick={() => setTheme(value)}
          size="icon-sm"
          title={label}
          variant={isSelected(value) ? "default" : "ghost"}
        >
          <Icon />
        </Button>
      ))}
    </ButtonGroup>
  )
}
