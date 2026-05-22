"use client";

import { useState } from "react";
import SubjectSelector, { Subject } from "@/components/SubjectSelector";
import ImageUploader from "@/components/ImageUploader";
import ProblemCountSelector from "@/components/ProblemCountSelector";
import ResultDisplay, { AnalysisResult } from "@/components/ResultDisplay";
import RyuraiMascot from "@/components/RyuraiMascot";

export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleImageSelect(file: File) {
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }

  async function handleGenerate() {
    if (!subject) { setError("과목을 먼저 골라주세요! 🤪"); return; }
    if (!imageFile) { setError("문제 사진을 올려주세요! 🤪"); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("subject", subject);
      formData.append("count", String(count));

      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "알 수 없는 오류");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  const canGenerate = !!subject && !!imageFile && !loading;

  return (
    <main className="min-h-screen px-4 py-10 bunny-bg">
      {/* 하얀 배경 + 떠다니는 류라이 모티프 */}
      <div className="bg-characters" aria-hidden>
        <div className="bg-sun" />
        <div className="bg-wave" />
      </div>
      <RyuraiMascot size={70} mood="wow" className="bg-ryurai bg-ryurai-1" />
      <RyuraiMascot size={80} mood="wink" className="bg-ryurai bg-ryurai-2" />

      <div className="max-w-2xl mx-auto relative z-10">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <div className="char-row mx-auto mb-3" aria-hidden>
            <RyuraiMascot size={64} mood="silly" />
            <RyuraiMascot size={88} mood="wow" className="ryurai-wobble" />
            <RyuraiMascot size={64} mood="wink" />
          </div>
          <h1 className="bunny-title text-4xl mb-2">서아의 오답노트</h1>
          <p className="text-amber-700 text-sm font-semibold">
            🤪 문제 사진을 올리면 웃긴 류라이랑 AI가 비슷한 문제를 만들어줘요!
          </p>
        </div>

        {/* 과목 선택 */}
        <section className="bunny-card rounded-3xl p-6 mb-5">
          <h2 className="bunny-section-title">📚 과목 선택</h2>
          <SubjectSelector selected={subject} onChange={setSubject} />
        </section>

        {/* 이미지 업로드 */}
        <section className="bunny-card rounded-3xl p-6 mb-5">
          <h2 className="bunny-section-title">📸 문제 사진 업로드</h2>
          <ImageUploader onImageSelect={handleImageSelect} previewUrl={previewUrl} />
        </section>

        {/* 문제 개수 */}
        <section className="bunny-card rounded-3xl p-6 mb-5">
          <h2 className="bunny-section-title">🔢 생성할 문제 개수</h2>
          <ProblemCountSelector count={count} onChange={setCount} />
        </section>

        {/* 오류 메시지 */}
        {error && (
          <div className="mb-4 p-4 rounded-2xl text-sm text-gray-800 border-2 border-amber-200 bg-amber-50 font-semibold">
            {error}
          </div>
        )}

        {/* 문제 생성하기 버튼 */}
        <button
          onClick={handleGenerate}
          disabled={!canGenerate}
          className={`bunny-btn-main w-full py-5 rounded-full text-lg font-extrabold ${loading ? "loading-hop" : ""}`}
        >
          {loading ? "🤪 류라이가 열심히 문제를 만드는 중..." : "✏️ 문제 생성하기"}
        </button>

        {/* 결과 */}
        {result && <ResultDisplay result={result} />}

        <footer className="mt-10 text-center text-amber-400 text-xs">
          🤪 made for 서아 with 류라이 🍯
        </footer>
      </div>
    </main>
  );
}
