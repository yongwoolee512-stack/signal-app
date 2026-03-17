import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// 서버 사이드 Supabase 클라이언트 (service role)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// 사용자가 분석 결과에 피드백을 남기는 API
// POST /api/feedback
// body: { analysisId, rating: 'accurate'|'somewhat'|'wrong', comment? }
export async function POST(request) {
  try {
    const { analysisId, userId, rating, comment } = await request.json();

    if (!analysisId || !rating) {
      return NextResponse.json({ error: "필수 값이 빠져있습니다." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("feedback")
      .insert({
        analysis_id: analysisId,
        user_id: userId,
        rating,
        comment: comment || null,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, id: data.id });
  } catch (error) {
    console.error("Feedback API error:", error);
    return NextResponse.json({ error: "피드백 저장에 실패했습니다." }, { status: 500 });
  }
}
