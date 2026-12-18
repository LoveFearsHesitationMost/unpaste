import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError
} from "react-router"
import { ThemeProvider } from "next-themes"
import { WarningCircleIcon } from "@phosphor-icons/react"
import type { Route } from "./+types/root"
import "./app.css"
import { BrandMark } from "~/components/brand-mark"
import { SiteHeader } from "~/components/site-header"
import { Button } from "~/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "~/components/ui/empty"
import { userContext } from "~/context"
import { authMiddleware } from "~/lib/auth.server"

/**
 * 所有路由的鉴权入口：把当前用户写进 context，未登录时为 null。
 * 只有 middleware / loader / action 会用到它，因此浏览器包里不会包含
 * 任何服务端代码（React Router 会剥掉这些 export 及其独占的 import）。
 */
export const middleware: Route.MiddlewareFunction[] = [authMiddleware]

export const meta: Route.MetaFunction = () => [
  { title: "unpaste" },
  {
    name: "description",
    content:
      "部署在 Cloudflare Workers 上的极简 pastebin：D1 存储、Shiki 高亮、GitHub 登录。"
  }
]

/**
 * 站点图标：SVG 优先，ICO 兜底旧浏览器；Apple 与 PWA 图标由 manifest 声明。
 */
export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
  { rel: "manifest", href: "/manifest.webmanifest" }
]

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="application-name" content="unpaste" />
        <meta name="theme-color" content="#8ac6ff" />
        <Meta />
        <Links />
      </head>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          disableTransitionOnChange
          enableSystem
        >
          {children}
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export async function loader({ context }: Route.LoaderArgs) {
  return { user: context.get(userContext) }
}

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-3 pb-8 sm:px-6 sm:pt-5">
        <Outlet />
      </main>
      <footer className="px-4 py-6 text-center text-xs leading-6 text-balance text-muted-foreground">
        unpaste · React Router v8 on Cloudflare Workers · D1 + Drizzle · Shiki
      </footer>
    </div>
  )
}

export function ErrorBoundary() {
  const error = useRouteError()
  const is404 = isRouteErrorResponse(error) && error.status === 404
  const status = isRouteErrorResponse(error) ? error.status : 500
  const detail = is404
    ? "你要找的内容不存在，或者你没有访问它的权限。"
    : isRouteErrorResponse(error)
      ? error.statusText || "请求处理失败。"
      : "服务器出错了，请稍后再试。"

  return (
    <div className="flex min-h-svh flex-col">
      <header>
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center px-4 sm:h-20 sm:px-6">
          <Link
            className="flex items-center gap-2.5 font-heading text-2xl font-extrabold tracking-tight"
            to="/"
          >
            <BrandMark className="size-9" />
            unpaste
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WarningCircleIcon />
            </EmptyMedia>
            <EmptyTitle>
              {is404 ? "404 · 找不到资源" : `${status} · 出错了`}
            </EmptyTitle>
            <EmptyDescription>{detail}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button nativeButton={false} render={<Link to="/" />}>
              回到首页
            </Button>
          </EmptyContent>
        </Empty>
      </main>
      {!is404 && import.meta.env.DEV && error instanceof Error && (
        <pre className="mx-auto mb-8 w-full max-w-3xl overflow-x-auto rounded-md bg-muted p-4 text-xs">
          <code>{error.stack}</code>
        </pre>
      )}
    </div>
  )
}
