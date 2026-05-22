import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SUBJECT_PROMPTS: Record<string, string> = {
  국어: "중학교 국어",
  영어: "중학교 영어",
  수학: "중학교 수학",
  과학: "중학교 과학",
  역사: "중학교 역사",
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get("image") as File;
    const subject = formData.get("subject") as string;
    const count = parseInt(formData.get("count") as string, 10);

    if (!imageFile || !subject || !count) {
      return NextResponse.json({ error: "필수 입력값이 없습니다." }, { status: 400 });
    }

    const bytes = await imageFile.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = imageFile.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

    const subjectLabel = SUBJECT_PROMPTS[subject] || subject;

    const systemPrompt = `당신은 ${subjectLabel} 전문 교사입니다. 학생이 업로드한 문제 사진을 분석하여 JSON 형식으로 응답해주세요.
응답은 반드시 아래 JSON 구조만 반환하고, 마크다운 코드블록 없이 순수 JSON만 반환하세요.`;

    const userPrompt = `다음 ${subjectLabel} 문제 사진을 분석하고 아래 JSON 형식으로 응답해주세요:

{
  "topic": "이 문제의 핵심 주제 (한 줄)",
  "concept_summary": "관련 단원의 중점 개념 요약 (3~5문장)",
  "concepts": ["핵심 개념 1", "핵심 개념 2", "핵심 개념 3"],
  "similar_problems": [
    {
      "question": "유사 문제 내용",
      "answer": "정답",
      "explanation": "해설",
      "figure_svg": "도형/그래프가 필요한 문제만 SVG 문자열, 필요 없으면 빈 문자열"
    }
  ],
  "fill_in_the_blank": [
    {
      "question": "빈칸이 포함된 문장 (예: ___는 xxx이다.)",
      "answer": "빈칸 정답"
    }
  ]
}

- similar_problems: 업로드한 문제와 유사한 문제를 정확히 ${count}개 생성
- fill_in_the_blank: 해당 단원 핵심 개념 관련 빈칸 뚫기 문제를 정확히 10개 생성
- 모든 문제는 중학교 수준에 맞게 작성
- 수식·기호(분수, 지수, 제곱근, 부등호 등)는 반드시 LaTeX 문법으로 작성하고 인라인 수식은 $...$, 별도 줄 수식은 $$...$$ 로 감싸세요. 예: 분수는 $\\frac{1}{2}$, 지수는 $x^2$, 제곱근은 $\\sqrt{2}$. JSON 문자열 안이므로 백슬래시는 \\\\ 로 이스케이프하세요.
- figure_svg: 삼각형·사각형·원·좌표평면·그래프 등 그림이 있어야 이해되는 문제에는 해당 도형을 그린 SVG를 반드시 포함하세요. 그림이 필요 없는 문제는 빈 문자열("")로 두세요.
  - SVG 규칙: width/height 대신 viewBox를 쓰고(예: viewBox="0 0 240 200"), 외부 리소스·script·이벤트 속성 없이 자체 완결형으로 작성하세요. 선은 stroke="#444", 채움은 옅은 색을 사용하고, 꼭짓점/길이 라벨(A, B, 8 cm 등)은 <text>로 표시하세요. SVG도 JSON 문자열이므로 큰따옴표는 작은따옴표로 쓰거나 이스케이프하세요.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${base64}`, detail: "auto" },
            },
            { type: "text", text: userPrompt },
          ],
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content || "";
    const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
    const result = JSON.parse(cleaned);

    return NextResponse.json(result);
  } catch (error) {
    console.error("분석 오류:", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "AI 응답 파싱 실패. 다시 시도해주세요." }, { status: 500 });
    }
    return NextResponse.json({ error: "문제 분석 중 오류가 발생했습니다." }, { status: 500 });
  }
}
