"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function InputPage() {
  const router = useRouter();
  const params = useParams();
  const relId = params.id;

  const [relation, setRelation] = useState(null);
  const [tab, setTab] = useState("paste");
  const [chat, setChat] = useState("");
  const [manual, setManual] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadRelation();
  }, [relId]);

  async function loadRelation() {
    const supabase = createClient();
    const { data } = await supabase
      .from("relations")
      .select("*")
      .eq("id", relId)
      .single();
    setRelation(data);
  }

  async function runAnalysis() {
    const text = tab === "paste" ? chat : manual;
    if (!text.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: relation?.nickname || "상대",
          relationType: relation?.relation_type || "썸",
          duration: relation?.duration || "",
          lastMeet: relation?.last_meet || "",
          contactFreq: relation?.contact_freq || "",
          concern: relation?.concern || "",
          chatLog: text,
          inputType: tab,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "분석에 실패했습니다");
      }

      const analysis = await res.json();

      // Supabase에 저장
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      const { data: saved, error: saveError } = await supabase
        .from("analyses")
        .insert({
          relation_id: relId,
          user_id: user.id,
          temperature: analysis.temperature,
          phase: analysis.phase,
          phase_description: analysis.phaseDescription,
          risk_level: analysis.riskLevel,
          stance: analysis.stance,
          interest: analysis.interest,
          distancing: analysis.distancing,
          confusion: analysis.confusion,
          attachment_type: analysis.attachmentType,
          attachment_description: analysis.attachmentDescription,
          attachment_scores: analysis.attachmentScores,
          initiative: analysis.initiative,
          positive_signals: analysis.positiveSignals,
          negative_signals: analysis.negativeSignals,
          signals: analysis.signals,
          risks: analysis.risks,
          do_list: analysis.doList,
          dont_list: analysis.dontList,
          actions: analysis.actions,
          messages: analysis.messages,
          confidence: analysis.confidence,
          reasoning: analysis.reasoning,
          prompt_version: analysis.promptVersion,
          model: analysis.model,
          raw_input: text.substring(0, 5000),
        })
        .select()
        .single();

      if (saved) {
        router.push(`/result/${saved.id}`);
      } else {
        throw new Error(saveError?.message || "저장 실패");
      }
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  return (
    <div className="py-4 pb-20">
      <div className="flex items-center justify-between mb-5">
        <button onClick={() => router.push("/dashboard")} className="text-sm text-gray-400">← 뒤로</button>
        <span className="font-bold text-sm">{relation?.nickname || ""} 대화 입력</span>
        <div className="w-10" />
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-lg p-0.5 mb-4">
        {[{ k: "paste", l: "대화 붙여넣기" }, { k: "manual", l: "수동 요약" }].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`flex-1 py-2.5 rounded-md text-xs font-medium transition
              ${tab === t.k ? "bg-white text-gray-900 shadow-sm font-semibold" : "text-gray-500"}`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "paste" ? (
        <div className="animate-fadeUp">
          <label className="block text-xs font-semibold text-gray-500 mb-1">카카오톡 대화 내용</label>
          <textarea
            value={chat}
            onChange={(e) => setChat(e.target.value)}
            rows={10}
            placeholder={"카카오톡 대화를 그대로 붙여넣으세요.\n\n형식 예시:\n2026-03-10 22:14 나: 오늘 뭐해?\n2026-03-10 22:40 상대: 집이야 ㅎㅎ\n\n또는 간단히:\n나: 안녕!\n상대: 안녕 ㅎㅎ"}
            className="w-full px-3 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-signal-400 resize-y leading-relaxed"
          />
          <p className="text-xs text-gray-400 mt-1">
            {chat.length > 0 ? `${chat.length}자 입력됨` : "카톡 > 대화방 > ≡ > 대화 내보내기"}
          </p>
        </div>
      ) : (
        <div className="animate-fadeUp">
          <label className="block text-xs font-semibold text-gray-500 mb-1">상황 요약</label>
          <textarea
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            rows={10}
            placeholder={"최근 대화 상황을 요약해주세요.\n\n예시:\n- 최근 일주일간 내가 먼저 연락 3번\n- 상대가 약속은 미룸\n- 답장은 오지만 점점 짧아짐\n- 이모지 사용이 줄었음"}
            className="w-full px-3 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-signal-400 resize-y leading-relaxed"
          />
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600">
          {error}
        </div>
      )}

      <button
        onClick={runAnalysis}
        disabled={!(tab === "paste" ? chat : manual).trim() || loading}
        className={`w-full mt-5 py-3 rounded-xl font-bold text-sm text-white transition
          ${(tab === "paste" ? chat : manual).trim() && !loading
            ? "bg-gradient-to-r from-signal-500 to-red-500 shadow-lg shadow-signal-500/20"
            : "bg-gray-300"
          }`}
      >
        {loading ? "AI 분석 중..." : "🔍 AI 분석 실행"}
      </button>

      {loading && (
        <div className="fixed inset-0 bg-gray-50/95 flex flex-col items-center justify-center z-50 gap-4">
          <div className="w-10 h-10 border-3 border-gray-200 border-t-signal-500 rounded-full animate-spin" />
          <p className="text-sm font-bold">대화를 분석하고 있어요...</p>
          <p className="text-xs text-gray-500">맥락 파악 · 신호 추출 · 애착유형 분석</p>
        </div>
      )}
    </div>
  );
}
