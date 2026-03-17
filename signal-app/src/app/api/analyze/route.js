import { NextResponse } from "next/server";
import OpenAI from "openai";
import { SYSTEM_PROMPT, buildAnalysisPrompt, PROMPT_VERSION } from "@/lib/prompts";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request) {
  try {
    const body = await request.json();
    const { nickname, relationType, duration, lastMeet, contactFreq, concern, chatLog, inputType } = body;

    if (!chatLog || chatLog.trim().length < 10) {
      return NextResponse.json({ error: "대화 내용이 너무 짧습니다." }, { status: 400 });
    }

    const userPrompt = buildAnalysisPrompt({
      nickname, relationType, duration, lastMeet, contactFreq, concern, chatLog,
    });

    const model = process.env.OPENAI_MODEL || "gpt-4o";

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "AI 응답이 비어있습니다." }, { status: 500 });
    }

    let analysis;
    try {
      analysis = JSON.parse(content);
    } catch {
      return NextResponse.json({ error: "AI 응답을 파싱할 수 없습니다." }, { status: 500 });
    }

    // 메타데이터 추가
    analysis.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    analysis.createdAt = new Date().toISOString();
    analysis.promptVersion = PROMPT_VERSION;
    analysis.model = model;

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analysis API error:", error);

    if (error?.status === 401) {
      return NextResponse.json({ error: "OpenAI API 키가 올바르지 않습니다." }, { status: 401 });
    }
    if (error?.status === 429) {
      return NextResponse.json({ error: "요청이 너무 많습니다. 잠시 후 다시 시도하세요." }, { status: 429 });
    }

    return NextResponse.json({ error: "분석 중 오류가 발생했습니다." }, { status: 500 });
  }
}
