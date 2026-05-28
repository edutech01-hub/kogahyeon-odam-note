"use client";

import { useRef, useState } from "react";

interface Props {
  onImageSelect: (file: File, preview: string) => void;
  preview: string | null;
}

export default function ImageUploader({ onImageSelect, preview }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => onImageSelect(file, e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors
        ${dragging ? "border-yellow-400 bg-yellow-50" : "border-yellow-300 bg-white hover:bg-yellow-50"}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
      />
      {preview ? (
        <img src={preview} alt="업로드된 문제" className="max-h-64 mx-auto rounded-xl object-contain" />
      ) : (
        <div className="py-8">
          <p className="text-4xl mb-3">📷</p>
          <p className="text-gray-500 font-medium">문제 사진을 여기에 끌어다 놓거나 클릭하여 업로드</p>
          <p className="text-gray-400 text-sm mt-1">JPG, PNG, WEBP 지원</p>
        </div>
      )}
    </div>
  );
}
