"use client";

import { useMemo } from "react";
import katex from "katex";

interface MathTextProps {
  /** $...$ (인라인) 또는 $$...$$ (블록) 수식이 섞인 일반 텍스트 */
  text: string;
  className?: string;
}

/**
 * 텍스트를 일반 글자와 수식 토큰으로 나눠 KaTeX로 렌더링한다.
 * 예: "기울기는 $\\frac{1}{2}$ 이다" → 분수 부분만 수식으로 표시.
 */
export default function MathText({ text, className }: MathTextProps) {
  const parts = useMemo(() => {
    if (!text) return [];
    // $$...$$ (블록) 와 $...$ (인라인) 을 모두 잡는다.
    const regex = /(\$\$[^$]+\$\$|\$[^$\n]+\$)/g;
    const segments = text.split(regex);

    return segments.map((seg, i) => {
      const isBlock = seg.startsWith("$$") && seg.endsWith("$$");
      const isInline = !isBlock && seg.startsWith("$") && seg.endsWith("$") && seg.length > 1;

      if (!isBlock && !isInline) {
        return { key: i, kind: "text" as const, value: seg };
      }

      const latex = isBlock ? seg.slice(2, -2) : seg.slice(1, -1);
      try {
        const html = katex.renderToString(latex, {
          displayMode: isBlock,
          throwOnError: false,
        });
        return { key: i, kind: "math" as const, html, isBlock };
      } catch {
        // 변환 실패 시 원본 텍스트 그대로 노출
        return { key: i, kind: "text" as const, value: seg };
      }
    });
  }, [text]);

  return (
    <span className={className}>
      {parts.map((p) =>
        p.kind === "text" ? (
          <span key={p.key} style={{ whiteSpace: "pre-wrap" }}>
            {p.value}
          </span>
        ) : (
          <span
            key={p.key}
            style={p.isBlock ? { display: "block", margin: "0.4em 0" } : undefined}
            dangerouslySetInnerHTML={{ __html: p.html }}
          />
        )
      )}
    </span>
  );
}
