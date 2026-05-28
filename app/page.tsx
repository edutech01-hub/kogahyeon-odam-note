"use client";

import { useState } from "react";
import SubjectSelector, { Subject } from "./components/SubjectSelector";
import ImageUploader from "./components/ImageUploader";
import ProblemCountSelector from "./components/ProblemCountSelector";
import AnalysisResult from "./components/AnalysisResult";
import ProblemList from "./components/ProblemList";
import FillInBlankList from "./components/FillInBlankList";

interface AnalysisData {
  analysis: {
    topic: string;
    unit: string;
    concepts: string[];
    conceptSummary: string;
  };
  problems: {
    type: string;
    question: string;
    choices: string[];
    answer: string;
    explanation: string;
  }[];
  fillInBlanks: {
    sentence: string;
    answer: string;
    hint: string;
  }[];
}

export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (file: File, prev: string) => {
    setImageFile(file);
    setPreview(prev);
    setResult(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!subject) { setError("과목을 선택해주세요."); return; }
    if (!imageFile) { setError("문제 사진을 업로드해주세요."); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const fd = new FormData();
      fd.append("image", imageFile);
      fd.append("subject", subject);
      fd.append("count", String(count));

      const res = await fetch("/api/analyze", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "오류가 발생했습니다.");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubject(null);
    setImageFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setCount(5);
  };

  return (
    <div className="min-h-screen bg-yellow-50">
      {/* 헤더 */}
      <header className="bg-yellow-400 shadow-md">
        <div className="max-w-2xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              🐥 고가현의 오답노트
            </h1>
            <p className="text-yellow-100 text-sm mt-0.5">문제 사진으로 나만의 오답 문제 만들기</p>
          </div>
          {result && (
            <button
              onClick={handleReset}
              className="bg-white text-yellow-600 font-bold px-4 py-2 rounded-full text-sm hover:bg-yellow-50 transition"
            >
              처음으로
            </button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {!result ? (
          /* 입력 영역 */
          <div className="bg-white rounded-3xl shadow-md p-6 space-y-6">
            {/* 과목 선택 */}
            <section>
              <h2 className="text-base font-bold text-gray-700 mb-3">1️⃣ 과목 선택</h2>
              <SubjectSelector selected={subject} onChange={setSubject} />
            </section>

            {/* 이미지 업로드 */}
            <section>
              <h2 className="text-base font-bold text-gray-700 mb-3">2️⃣ 문제 사진 업로드</h2>
              <ImageUploader onImageSelect={handleImageSelect} preview={preview} />
            </section>

            {/* 문제 개수 선택 */}
            <section>
              <h2 className="text-base font-bold text-gray-700 mb-3">3️⃣ 생성할 문제 개수</h2>
              <ProblemCountSelector selected={count} onChange={setCount} />
            </section>

            {/* 오류 메시지 */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* 생성 버튼 */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 disabled:bg-yellow-200
                text-white font-extrabold text-lg shadow-md transition-all duration-200 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  AI가 문제를 분석 중...
                </span>
              ) : (
                "✨ 문제 생성하기"
              )}
            </button>
          </div>
        ) : (
          /* 결과 영역 */
          <div className="space-y-6">
            <AnalysisResult analysis={result.analysis} />
            <ProblemList problems={result.problems} />
            <FillInBlankList items={result.fillInBlanks} />

            <button
              onClick={handleReset}
              className="w-full py-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-white font-extrabold text-lg shadow-md transition-all"
            >
              🔄 새 문제 업로드하기
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
