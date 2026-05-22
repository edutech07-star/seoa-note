"use client";

import { useMemo } from "react";

interface FigureSvgProps {
  /** AI가 생성한 SVG 문자열 (없으면 아무것도 렌더링하지 않음) */
  svg?: string;
}

/**
 * AI가 만든 SVG 도형을 렌더링한다.
 * 외부 입력이므로 <script>, 이벤트 핸들러(onclick 등), javascript: URL 등을
 * 제거하는 최소한의 정리를 거친 뒤 표시한다.
 */
export default function FigureSvg({ svg }: FigureSvgProps) {
  const safe = useMemo(() => {
    if (!svg) return "";
    const trimmed = svg.trim();
    // <svg ...>로 시작하는 경우만 신뢰
    if (!trimmed.toLowerCase().startsWith("<svg")) return "";
    return trimmed
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<\s*foreignObject[\s\S]*?<\/\s*foreignObject>/gi, "")
      .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
      .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
      .replace(/(href|xlink:href)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
  }, [svg]);

  if (!safe) return null;

  return (
    <div
      className="figure-svg my-3 mx-auto max-w-[280px]"
      aria-label="문제 그림"
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
