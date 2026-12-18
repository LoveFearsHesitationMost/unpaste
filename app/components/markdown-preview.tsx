import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"

type MarkdownPreviewProps = {
  children: string
}

/**
 * 渲染 Markdown 富文本。
 *
 * 刻意不引入 `rehype-raw`：片段内容来自任意用户，保持 react-markdown 默认的
 * “不渲染原始 HTML”行为可以避免 XSS。
 */
export function MarkdownPreview({ children }: MarkdownPreviewProps) {
  return (
    <div       className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-heading prose-a:text-accent-foreground prose-a:font-medium prose-a:underline-offset-4 prose-code:rounded-md prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:before:content-none prose-code:after:content-none prose-pre:overflow-x-auto prose-pre:rounded-2xl prose-pre:bg-muted prose-pre:text-foreground [&_pre_code]:rounded-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node: _node, href, ...props }) => {
            const isExternal =
              typeof href === "string" && /^https?:\/\//i.test(href)

            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                {...props}
              />
            )
          }
        }}
      >
        {children}
      </Markdown>
    </div>
  )
}
