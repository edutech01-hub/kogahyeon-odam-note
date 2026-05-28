"use client";

interface Analysis {
  topic: string;
  unit: string;
  concepts: string[];
  conceptSummary: string;
}

interface Props {
  analysis: Analysis;
}

export default function AnalysisResult({ analysis }: Props) {
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5">
      <h2 className="text-xl font-bold text-yellow-700 mb-4">📚 문제 분석 결과</h2>

      <div className="space-y-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">핵심 주제</p>
          <p className="text-gray-800 font-medium">{analysis.topic}</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">관련 단원</p>
          <p className="text-gray-800 font-medium">{analysis.unit}</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">핵심 개념</p>
          <div className="flex flex-wrap gap-2">
            {analysis.concepts.map((c, i) => (
              <span key={i} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">단원 개념 요약</p>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{analysis.conceptSummary}</p>
        </div>
      </div>
    </div>
  );
}
