"use client";

import { useState } from "react";

interface FillItem {
  sentence: string;
  answer: string;
  hint: string;
}

interface Props {
  items: FillItem[];
}

export default function FillInBlankList({ items }: Props) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  const toggle = (i: number) => setRevealed((prev) => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800">📝 핵심 개념 빈칸 채우기 ({items.length}개)</h2>
      {items.map((item, i) => {
        const isCorrect = userAnswers[i]?.trim() === item.answer.trim();
        return (
          <div key={i} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-start gap-3 mb-3">
              <span className="bg-blue-400 text-white text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap mt-0.5">
                {i + 1}번
              </span>
              <p className="text-gray-800 font-medium flex-1 whitespace-pre-line">{item.sentence}</p>
            </div>

            <div className="ml-10 space-y-2">
              <p className="text-xs text-gray-400">힌트: {item.hint}</p>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={userAnswers[i] ?? ""}
                  onChange={(e) => setUserAnswers((prev) => ({ ...prev, [i]: e.target.value }))}
                  placeholder="정답 입력..."
                  className={`border rounded-lg px-3 py-1.5 text-sm outline-none transition-colors
                    ${userAnswers[i] !== undefined
                      ? isCorrect ? "border-green-400 bg-green-50" : "border-red-300 bg-red-50"
                      : "border-gray-300 focus:border-yellow-400"}`}
                />
                {userAnswers[i] !== undefined && (
                  <span className={`text-sm font-bold ${isCorrect ? "text-green-600" : "text-red-500"}`}>
                    {isCorrect ? "✅ 정답!" : "❌ 오답"}
                  </span>
                )}
              </div>

              <button
                onClick={() => toggle(i)}
                className="text-sm text-blue-500 hover:text-blue-700 font-semibold underline underline-offset-2"
              >
                {revealed[i] ? "정답 숨기기" : "정답 보기"}
              </button>
              {revealed[i] && (
                <p className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg inline-block">
                  정답: {item.answer}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
