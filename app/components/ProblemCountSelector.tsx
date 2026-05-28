"use client";

const COUNTS = [3, 5, 7, 10];

interface Props {
  selected: number;
  onChange: (n: number) => void;
}

export default function ProblemCountSelector({ selected, onChange }: Props) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="font-semibold text-gray-600">문제 개수:</span>
      {COUNTS.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`w-12 h-12 rounded-full font-bold text-base border-2 transition-all duration-200
            ${selected === n
              ? "bg-yellow-400 border-yellow-400 text-white shadow-md scale-110"
              : "border-yellow-300 text-yellow-700 hover:bg-yellow-50"}`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
