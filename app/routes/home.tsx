import { CodeIcon, PlusIcon } from "@phosphor-icons/react"
import { Link } from "react-router"
import type { Route } from "./+types/home"
import { ListPagination } from "~/components/list-pagination"
import { SnippetCard, toSnippetCardData } from "~/components/snippet-card"
import { Button } from "~/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "~/components/ui/empty"
import { listSnippets } from "~/lib/snippets.server"
import { PAGE_SIZE } from "~/lib/validation"

export function meta(_: Route.MetaArgs) {
  return [
    { title: "unpaste — 极简 pastebin" },
    {
      name: "description",
      content:
        "把代码或文本粘成一条随机链接：Cloudflare Workers + D1 存储、Shiki 高亮、GitHub 登录。"
    }
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url)
  const parsedPage = Number.parseInt(url.searchParams.get("page") ?? "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const { items, total } = await listSnippets(
    { visibility: "public" },
    PAGE_SIZE,
    (page - 1) * PAGE_SIZE
  )

  return {
    items: items.map(toSnippetCardData),
    page,
    total,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE))
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { items, page, total, pageCount } = loaderData

  return (
    <div className="flex flex-col gap-7 sm:gap-9">
      <section className="relative isolate overflow-hidden rounded-3xl bg-secondary px-5 py-6 text-secondary-foreground sm:rounded-4xl sm:p-8 lg:px-11 lg:py-10">
        <PasteArtwork />
        <div className="flex flex-col items-start gap-3 sm:w-3/5">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            把代码变成链接
          </h1>
          <p className="max-w-md text-sm leading-6 text-pretty lg:text-base lg:leading-7">
            粘贴代码或文本，生成一条随机链接。你可以公开分享，也可以设为私密，仅自己和管理员可见。
          </p>
          <Button
            nativeButton={false}
            render={<Link to="/new" />}
            size="lg"
            className="mt-4 sm:mt-3"
          >
            <PlusIcon data-icon="inline-start" weight="bold" />
            新建 snippet
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2 className="text-lg tracking-tight sm:text-xl">
            最新公开 snippet
          </h2>
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
            共 {total} 条
          </span>
        </div>

        {items.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CodeIcon />
              </EmptyMedia>
              <EmptyTitle>还没有公开的 snippet</EmptyTitle>
              <EmptyDescription>成为第一个分享代码的人。</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((snippet) => (
              <SnippetCard key={snippet.slug} snippet={snippet} />
            ))}
          </div>
        )}

        <ListPagination basePath="/" page={page} pageCount={pageCount} />
      </section>
    </div>
  )
}

function PasteArtwork() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 -z-10 h-20 w-auto max-w-[38%] sm:h-full sm:max-w-[40%]"
      viewBox="0 0 396 264"
      preserveAspectRatio="xMaxYMax meet"
    >
      <path
        fill="var(--art-sky)"
        d="M132 0h264v264H0a132 132 0 0 1 132-132A132 132 0 0 1 132 0"
      />
      <path
        fill="var(--primary)"
        d="M132 0h132v132A132 132 0 0 1 132 0M0 264h132V132A132 132 0 0 0 0 264"
      />
      <path
        fill="var(--art-blue)"
        d="M264 0h132v132A132 132 0 0 1 264 0M132 264a132 132 0 0 1 264 0"
      />
      <circle cx="361" cy="211" r="79" fill="var(--art-aqua)" />
      <path
        fill="var(--art-paper)"
        d="M330 104q0 51 51 51-51 0-51 51 0-51-51-51 51 0 51-51M81 50q0 27 27 27-27 0-27 27 0-27-27-27 27 0 27-27"
      />
      <g transform="rotate(-11 197 139)">
        <rect
          fill="var(--art-ink)"
          x="124"
          y="54"
          width="146"
          height="174"
          rx="25"
        />
        <rect
          fill="var(--art-paper)"
          x="135"
          y="65"
          width="124"
          height="152"
          rx="16"
        />
        <rect
          fill="var(--art-blue)"
          x="162"
          y="40"
          width="70"
          height="39"
          rx="15"
        />
        <path
          stroke="var(--art-paper)"
          strokeWidth="7"
          strokeLinecap="round"
          d="M187 58h20"
        />
        <g
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            stroke="var(--art-ink)"
            d="m174 111-16 15 16 15m46-30 16 15-16 15m-16-37-14 44"
          />
          <path stroke="var(--primary)" d="M158 171h78m-78 20h48" />
        </g>
      </g>
    </svg>
  )
}
