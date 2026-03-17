"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function ResultPage() {
  const router = useRouter();
  const params = useParams();
  const [r, setR] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => { loadResult(); }, [params.id]);

  async function loadResult() {
    const supabase = createClient();
    const { data } = await supabase
      .from("analyses")
      .select("*, relations(nickname, relation_type)")
      .eq("id", params.id)
      .single();
    setR(data);
  }

  const copy = (text, i) => {
    navigator.clipboard?.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied(null), 1500);
  };

  if (!r) return <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">불러오는 중...</div>;

  const tc = r.temperature > 70 ? "text-signal-500" : r.temperature > 50 ? "text-orange-500" : r.temperature > 35 ? "text-yellow-500" : "text-gray-500";
  const riskColor = r.risk_level === "높음" ? "text-signal-600 bg-signal-50" : r.risk_level === "중간" ? "text-orange-600 bg-orange-50" : "text-emerald-600 bg-emerald-50";

  return (
    <div className="py-4 pb-20">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => router.push("/dashboard")} className="text-sm text-gray-400">← 뒤로</button>
        <div className="flex gap-2">
          <button onClick={() => router.push(`/input/${r.relation_id}`)} className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500">새 분석</button>
          <button onClick={() => router.push(`/history/${r.relation_id}`)} className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500">히스토리</button>
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-4 animate-fadeUp">
        <p className="text-xs text-gray-400">{r.relations?.nickname || "상대"}과의 관계</p>
        <div className="flex justify-center gap-2 mt-2">
          <span className="text-xs font-semibold text-signal-600 bg-signal-50 px-3 py-1 rounded-full">{r.phase}</span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${riskColor}`}>위험도 {r.risk_level}</span>
        </div>
      </div>

      {/* Temperature */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-3 text-center animate-fadeUp animate-fadeUp-1">
        <p className="text-xs text-gray-500 mb-1">관계 온도</p>
        <p className={`text-5xl font-extrabold ${tc}`}>{r.temperature}</p>
        <div className="w-48 h-2 bg-gray-100 rounded-full mx-auto mt-3 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-signal-400 to-signal-600 rounded-full transition-all duration-1000" style={{ width: `${r.temperature}%` }} />
        </div>
        <p className="text-xs text-gray-500 mt-3 leading-relaxed">{r.phase_description}</p>
        <div className="mt-3 p-2 bg-gray-50 rounded-lg text-xs text-gray-600">📌 추천 스탠스: {r.stance}</div>
      </div>

      {/* 3-col stats */}
      <div className="grid grid-cols-3 gap-2 mb-3 animate-fadeUp animate-fadeUp-2">
        {[
          { l: "호감", v: r.interest, c: "text-emerald-500" },
          { l: "거리두기", v: r.distancing, c: "text-signal-500" },
          { l: "혼란", v: r.confusion, c: "text-yellow-500" },
        ].map((x) => (
          <div key={x.l} className="bg-white rounded-xl p-3 border border-gray-100 text-center">
            <div className={`text-xl font-extrabold ${x.c}`}>{x.v}%</div>
            <div className="text-[10px] text-gray-400 mt-0.5">{x.l}</div>
          </div>
        ))}
      </div>

      {/* Attachment + Initiative */}
      <div className="grid grid-cols-2 gap-2 mb-3 animate-fadeUp animate-fadeUp-3">
        <div className="bg-white rounded-xl p-3 border border-gray-100">
          <p className="text-[10px] text-gray-400">애착유형 추정</p>
          <p className="text-lg font-extrabold text-violet-600 mt-1">{r.attachment_type}</p>
          <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">{r.attachment_description}</p>
          {r.attachment_scores && (
            <div className="flex gap-1 mt-2">
              {Object.entries(r.attachment_scores).map(([k, v]) => (
                <div key={k} className="flex-1 h-1 bg-gray-100 rounded overflow-hidden">
                  <div
                    className="h-full rounded"
                    style={{
                      width: `${v}%`,
                      background: k === "secure" ? "#34d399" : k === "anxious" ? "#fbbf24" : "#9ca3af",
                    }}
                  />
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-between mt-1">
            {["안정", "불안", "회피"].map((l) => (
              <span key={l} className="text-[8px] text-gray-400">{l}</span>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-gray-100">
          <p className="text-[10px] text-gray-400">주도권</p>
          <p className="text-lg font-extrabold text-blue-500 mt-1">{r.initiative}</p>
        </div>
      </div>

      {/* Signals */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-3 animate-fadeUp animate-fadeUp-4">
        <p className="text-sm font-bold mb-3">📡 신호 분석</p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <p className="text-xs font-semibold text-emerald-500 mb-2">긍정 신호</p>
            {(r.positive_signals || []).map((s, i) => (
              <p key={i} className="text-xs text-gray-600 py-1 leading-relaxed">🟢 {s}</p>
            ))}
            {(!r.positive_signals || r.positive_signals.length === 0) && <p className="text-xs text-gray-400">없음</p>}
          </div>
          <div>
            <p className="text-xs font-semibold text-signal-500 mb-2">부정 신호</p>
            {(r.negative_signals || []).map((s, i) => (
              <p key={i} className="text-xs text-gray-600 py-1 leading-relaxed">🔴 {s}</p>
            ))}
            {(!r.negative_signals || r.negative_signals.length === 0) && <p className="text-xs text-gray-400">없음</p>}
          </div>
        </div>
        {(r.signals || []).map((s, i) => (
          <div key={i} className={`flex items-center gap-2 p-2 rounded-lg mb-1 text-xs ${s.positive ? "bg-emerald-50" : "bg-red-50"}`}>
            <span>{s.positive ? "🟢" : "🔴"}</span>
            <span className="font-semibold flex-1">{s.label}</span>
            <span className="text-gray-500">{s.value}</span>
          </div>
        ))}
      </div>

      {/* Risks */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-3">
        <p className="text-sm font-bold mb-3">⚠️ 위험도 경고</p>
        {(r.risks || []).map((x, i) => (
          <div key={i} className={`p-2 rounded-lg mb-2 text-xs ${x.level === "critical" ? "bg-red-50 text-red-600" : x.level === "high" ? "bg-orange-50 text-orange-700" : "bg-gray-50 text-gray-600"}`}>
            {x.level === "critical" ? "🚨 " : x.level === "high" ? "🔶 " : "💡 "}{x.text}
          </div>
        ))}
      </div>

      {/* Do / Don't */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-white rounded-xl p-3 border border-gray-100">
          <p className="text-xs font-bold text-emerald-500 mb-2">✅ 하면 좋은 행동</p>
          {(r.do_list || []).map((t, i) => (
            <p key={i} className="text-xs text-gray-600 py-1 leading-relaxed">{t}</p>
          ))}
        </div>
        <div className="bg-white rounded-xl p-3 border border-gray-100">
          <p className="text-xs font-bold text-signal-500 mb-2">❌ 하면 안 되는 행동</p>
          {(r.dont_list || []).map((t, i) => (
            <p key={i} className="text-xs text-gray-600 py-1 leading-relaxed">{t}</p>
          ))}
        </div>
      </div>

      {/* Action Plan */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-3">
        <p className="text-sm font-bold mb-3">📋 액션 플랜</p>
        {r.actions && [
          { l: "지금 당장", t: r.actions.immediate, c: "text-signal-600" },
          { l: "3일 내", t: r.actions.threeDays, c: "text-orange-600" },
          { l: "7일 내", t: r.actions.sevenDays, c: "text-violet-600" },
        ].map((a) => (
          <div key={a.l} className="p-2 bg-gray-50 rounded-lg mb-2 flex gap-2">
            <span className={`text-xs font-bold min-w-[60px] ${a.c}`}>{a.l}</span>
            <span className="text-xs text-gray-600">{a.t}</span>
          </div>
        ))}
      </div>

      {/* Messages */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-3">
        <p className="text-sm font-bold mb-3">💬 추천 메시지</p>
        {(r.messages || []).map((m, i) => (
          <div key={i} className="p-3 bg-gray-50 rounded-xl mb-2">
            <div className="flex justify-between items-center mb-2">
              <span className={`text-xs font-semibold ${i === 0 ? "text-emerald-500" : i === 1 ? "text-orange-500" : "text-violet-500"}`}>{m.type}</span>
              <button
                onClick={() => copy(m.text, i)}
                className="text-[10px] px-2 py-0.5 border border-gray-200 rounded text-gray-500 bg-white"
              >
                {copied === i ? "복사됨 ✓" : "복사"}
              </button>
            </div>
            <div className="text-sm text-gray-800 leading-relaxed p-2 bg-white rounded-lg border border-gray-100">{m.text}</div>
          </div>
        ))}
      </div>

      {/* Confidence */}
      {r.confidence && (
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <p className="text-sm font-bold mb-2">🎯 분석 확신도: {r.confidence}%</p>
          <p className="text-xs text-gray-500 leading-relaxed">{r.reasoning}</p>
        </div>
      )}
    </div>
  );
}
