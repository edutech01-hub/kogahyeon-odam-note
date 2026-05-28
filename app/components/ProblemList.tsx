"use client";

import { useState } from "react";

interface Problem {
  type: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
}

interface Props {
  problems: Problem[];
}

export default function ProblemList({ problems }: Props) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const toggle = (i: number) => setRevealed((prev) => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800">✏️ 유사 문제 ({problems.length}개)</h2>
      {problems.map((p, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-start gap-3 mb-3">
            <span className="bg-yellow-400 text-white text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap mt-0.5">
              {i + 1}번
            </span>
            <div className="flex-1">
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full mr-2">{p.type}</span>
              <p className="text-gray-800 font-medium mt-1 whitespace-pre-line">{p.question}</p>
            </div>
          </div>

          {p.choices.length > 0 && (
            <ul className="space-y-1.5 ml-10 mb-3">
              {p.choices.map((c, j) => (
                <li key={j} className="text-gray-700 text-sm">{c}</li>
              ))}
            </ul>
          )}

          <div className="ml-10">
            <button
              onClick={() => toggle(i)}
              className="text-sm text-yellow-600 hover:text-yellow-800 font-semibold underline underline-offset-2"
            >
              {revealed[i] ? "정답 숨기기 🙈" : "정답 확인하기 👁️"}
            </button>
            {revealed[i] && (
              <div className="mt-2 p-3 bg-yellow-50 rounded-xl text-sm">
                <p className="font-semibold text-yellow-800">정답: {p.answer}</p>
                <p className="text-gray-600 mt-1">{p.explanation}</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
