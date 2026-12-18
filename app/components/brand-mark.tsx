/**
 * 品牌标：天蓝底圆角方块 + 深蓝色 clipboard-check。
 * 与 public/favicon.svg、PWA 图标同源，改这里要同步重新生成位图图标。
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect fill="var(--primary)" height="24" rx="5.25" width="24" />
      <g
        fill="none"
        stroke="var(--primary-foreground)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.75"
        transform="translate(12 12) scale(0.82) translate(-12 -12)"
      >
        <path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v0M8 5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v0" />
        <path d="m9 14l2 2l4-5" />
      </g>
    </svg>
  )
}
