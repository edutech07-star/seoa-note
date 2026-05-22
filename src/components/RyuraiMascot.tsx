"use client";

interface RyuraiMascotProps {
  /** 크기(px) */
  size?: number;
  className?: string;
  /** 표정 변형 */
  mood?: "silly" | "wow" | "wink";
}

/**
 * 웃긴 모습의 마스코트 "류라이".
 * 사팔뜨기 눈 + 헤벌쭉 웃는 입 + 삐죽 솟은 머리카락의 바보스럽고 귀여운 캐릭터.
 * 외부 이미지 없이 인라인 SVG로 그려서 어디서든 가볍게 쓴다.
 */
export default function RyuraiMascot({ size = 96, className = "", mood = "silly" }: RyuraiMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`ryurai ${className}`}
      aria-label="류라이 캐릭터"
      role="img"
    >
      {/* 삐죽 머리카락 */}
      <path d="M60 10 L66 24 L74 14 L76 28 L88 22 L84 36" fill="none" stroke="#7c4a03" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 10 L54 24 L46 14 L44 28 L32 22 L36 36" fill="none" stroke="#7c4a03" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {/* 얼굴 */}
      <ellipse cx="60" cy="68" rx="44" ry="40" fill="#ffe08a" stroke="#e6a23c" strokeWidth="3" />
      {/* 볼 홍조 */}
      <circle cx="30" cy="78" r="8" fill="#ffb4a2" opacity="0.7" />
      <circle cx="90" cy="78" r="8" fill="#ffb4a2" opacity="0.7" />
      {/* 눈 (사팔뜨기) */}
      <circle cx="44" cy="60" r="11" fill="#fff" stroke="#7c4a03" strokeWidth="2.5" />
      <circle cx="76" cy="60" r="11" fill="#fff" stroke="#7c4a03" strokeWidth="2.5" />
      {mood === "wink" ? (
        <path d="M38 60 q6 6 12 0" fill="none" stroke="#222" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <circle cx={mood === "wow" ? 44 : 49} cy={mood === "wow" ? 60 : 63} r={mood === "wow" ? 6 : 4} fill="#222" />
      )}
      <circle cx={mood === "wow" ? 76 : 71} cy={mood === "wow" ? 60 : 57} r={mood === "wow" ? 6 : 4} fill="#222" />
      {/* 입 (헤벌쭉 + 혀) */}
      {mood === "wow" ? (
        <ellipse cx="60" cy="88" rx="11" ry="13" fill="#c1432e" stroke="#7c4a03" strokeWidth="2.5" />
      ) : (
        <>
          <path d="M40 84 Q60 108 80 84 Z" fill="#c1432e" stroke="#7c4a03" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M52 96 Q60 106 68 96 Z" fill="#ff8fa3" />
        </>
      )}
    </svg>
  );
}
