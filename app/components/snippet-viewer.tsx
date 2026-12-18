import { useState } from "react"
import { CodeIcon, EyeIcon, FileDashedIcon } from "@phosphor-icons/react"
import {
  CodeBlock,
  CodeBlockBody,
  CodeBlockCopyButton,
  CodeBlockFilename,
  CodeBlockFiles,
  CodeBlockHeader,
  CodeBlockItem
} from "~/components/code-block"
import { MarkdownPreview } from "~/components/markdown-preview"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "~/components/ui/empty"
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs"

export type ViewerFile = {
  filename: string
  language: string
  code: string
  /** Shiki 服务端渲染好的高亮 HTML。 */
  html: string
  isMarkdown: boolean
}

type PreviewMode = "preview" | "source"

type SnippetViewerProps = {
  files: ViewerFile[]
  /**
   * 当前展示的文件。由调用方持有，页面头部才能跟着标签页切换出正确的“原文”链接。
   */
  activeFile: ViewerFile | undefined
  onActiveFileChange: (file: ViewerFile) => void
}

export function SnippetViewer({
  files,
  activeFile,
  onActiveFileChange
}: SnippetViewerProps) {
  const [mode, setMode] = useState<PreviewMode>("preview")

  if (files.length === 0 || !activeFile) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileDashedIcon />
          </EmptyMedia>
          <EmptyTitle>没有文件</EmptyTitle>
          <EmptyDescription>该片段不包含任何文件。</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const showMarkdownPreview = activeFile.isMarkdown && mode === "preview"

  const handleFileChange = (filename: string) => {
    const next = files.find((file) => file.filename === filename)
    if (!next) return
    onActiveFileChange(next)
    // 换文件后回到预览态，避免沿用上一个文件留下的“源码”选择。
    setMode("preview")
  }

  return (
    <Tabs value={activeFile.filename} onValueChange={handleFileChange}>
      {files.length > 1 ? (
        <TabsList className="group-data-horizontal/tabs:h-11 w-full justify-start gap-1 overflow-x-auto overflow-y-hidden rounded-full bg-muted p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {files.map((file) => (
            <TabsTrigger
              key={file.filename}
              value={file.filename}
              className="max-w-40 min-w-0 flex-none sm:max-w-56"
              title={file.filename}
            >
              <span className="min-w-0 truncate">{file.filename}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      ) : null}

      <CodeBlock data={files} value={activeFile.filename}>
        <CodeBlockHeader>
          <CodeBlockFiles>
            {(item) => (
              <CodeBlockFilename value={item.filename}>
                {item.filename}
              </CodeBlockFilename>
            )}
          </CodeBlockFiles>
          <Badge variant="secondary">{activeFile.language}</Badge>
          {activeFile.isMarkdown ? (
            <>
              <Button
                variant={mode === "preview" ? "default" : "ghost"}
                size="sm"
                onClick={() => setMode("preview")}
              >
                <EyeIcon data-icon="inline-start" />
                预览
              </Button>
              <Button
                variant={mode === "source" ? "default" : "ghost"}
                size="sm"
                onClick={() => setMode("source")}
              >
                <CodeIcon data-icon="inline-start" />
                源码
              </Button>
            </>
          ) : null}
          <CodeBlockCopyButton />
        </CodeBlockHeader>

        {showMarkdownPreview ? (
          <div className="p-5 sm:p-7">
            <MarkdownPreview>{activeFile.code}</MarkdownPreview>
          </div>
        ) : (
          <CodeBlockBody>
            {(item) => (
              <CodeBlockItem value={item.filename}>
                <div dangerouslySetInnerHTML={{ __html: item.html }} />
              </CodeBlockItem>
            )}
          </CodeBlockBody>
        )}
      </CodeBlock>
    </Tabs>
  )
}
