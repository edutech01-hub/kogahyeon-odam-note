"use client";

export type Subject = "korean" | "english" | "math" | "science" | "history";

const SUBJECTS: { id: Subject; label: string; color: string; active: string }[] = [
  { id: "korean", label: "국어", color: "border-pink-300 text-pink-700 hover:bg-pink-50", active: "bg-pink-400 border-pink-400 text-white" },
  { id: "english", label: "영어", color: "border-blue-300 text-blue-700 hover:bg-blue-50", active: "bg-blue-400 border-blue-400 text-white" },
  { id: "math", label: "수학", color: "border-purple-300 text-purple-700 hover:bg-purple-50", active: "bg-purple-400 border-purple-400 text-white" },
  { id: "science", label: "과학", color: "border-green-300 text-green-700 hover:bg-green-50", active: "bg-green-400 border-green-400 text-white" },
  { id: "history", label: "역사", color: "border-orange-300 text-orange-700 hover:bg-orange-50", active: "bg-orange-400 border-orange-400 text-white" },
];

interface Props {
  selected: Subject | null;
  onChange: (s: Subject) => void;
}

export default function SubjectSelector({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {SUBJECTS.map((s) => (
        <button
          key={s.id}
          onClick={() => onChange(s.id)}
          className={`px-6 py-2.5 rounded-full border-2 font-bold text-base transition-all duration-200 shadow-sm
            ${selected === s.id ? s.active : s.color}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
