import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { normalizeFigureSpec } from "@/src/lib/math/normalizeFigureSpec";
import { validateFigureSpec } from "@/src/lib/math/validateFigure";
import { renderMathFigure } from "@/src/lib/math/renderMathFigure";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const subjectLabel: Record<string, string> = {
  korean: "중학교 국어",
  english: "중학교 영어",
  math: "중학교 수학",
  science: "중학교 과학",
  history: "중학교 역사",
};

const mathFigureHint = `
수학 문제에서 도형이 필요한 경우 각 problem에 "figureSpec" 필드를 포함하세요.

2D 도형 (삼각형, 원, 사각형):
"figureSpec": {
  "kind": "geometry2d",
  "figureType": "triangle" | "circle" | "quadrilateral",
  "points": { "A": [x, y], "B": [x, y], ... },
  "segments": [["A","B"], ["B","C"], ...],
  "labels": ["A","B","C"],
  "measurements": [
    { "type": "length", "target": "A-B", "value": 5 },
    { "type": "angle", "target": "A", "value": 60 }
  ]
}

3D 도형 (직육면체, 원기둥, 원뿔, 구, 각기둥, 각뿔):
"figureSpec": {
  "kind": "solid3d",
  "solidType": "cuboid" | "cube" | "prism" | "pyramid" | "cylinder" | "cone" | "sphere",
  "width": 4, "depth": 3, "height": 5,
  "radius": 3,
  "base": { "type": "regular", "sides": 3, "edge": 4 }
}

도형이 불필요한 문제는 figureSpec을 생략하세요.`;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get("image") as File;
    const subject = formData.get("subject") as string;
    const count = parseInt(formData.get("count") as string, 10);

    if (!imageFile || !subject) {
      return NextResponse.json(
        { error: "이미지와 과목을 입력해주세요." },
        { status: 400 },
      );
    }

    const bytes = await imageFile.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = imageFile.type || "image/jpeg";

    const prompt = `당신은 ${subjectLabel[subject]} 전문 교사입니다.
업로드된 문제 이미지를 분석하여 다음 JSON 형식으로 정확하게 응답해주세요.

{
  "analysis": {
    "topic": "문제의 핵심 주제 (1~2문장)",
    "unit": "관련 단원명",
    "concepts": ["핵심 개념 1", "핵심 개념 2", "핵심 개념 3"],
    "conceptSummary": "단원의 핵심 개념 요약 (3~5문장)"
  },
  "problems": [
    {
      "type": "객관식 또는 주관식",
      "question": "문제 내용",
      "choices": ["①...", "②...", "③...", "④...", "⑤..."],
      "answer": "정답",
      "explanation": "해설",
      "figureSpec": { ... }
    }
  ],
  "fillInBlanks": [
    {
      "sentence": "빈칸이 포함된 문장 (빈칸은 ___로 표시)",
      "answer": "정답",
      "hint": "힌트"
    }
  ]
}

규칙:
- problems는 업로드한 이미지의 문제와 유사한 유형으로 정확히 ${count}개 생성
- 객관식은 choices 배열 포함, 주관식은 choices를 빈 배열로
- fillInBlanks는 핵심 개념 관련 빈칸 채우기 문제를 정확히 10개 생성
- 모든 내용은 한국어로 작성
- JSON만 반환하고 다른 텍스트는 포함하지 마세요
${subject === "math" ? mathFigureHint : ""}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${base64}`, detail: "high" },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "AI 응답 파싱 실패" }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);

    // ── normalize → validate → render pipeline ────────────────────────────
    if (subject === "math" && Array.isArray(result.problems)) {
      for (const problem of result.problems) {
        const raw = problem.figureSpec;

        const { figure, warnings } = normalizeFigureSpec(raw, problem.question ?? "");
        const { ok, errors } = validateFigureSpec(figure);

        if (ok && figure) {
          try {
            problem.tikz = renderMathFigure(figure);
          } catch {
            problem.tikz = null;
            problem.figureErrors = ["render failed"];
          }
        } else {
          problem.tikz = null;
          problem.figureErrors = errors;
        }

        if (warnings.length > 0) {
          problem.figureWarnings = warnings;
        }

        delete problem.figureSpec;
      }
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
