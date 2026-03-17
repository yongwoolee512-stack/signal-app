"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function HistoryPage() {
  const router = useRouter();
  const params = useParams();
  const [analyses, setAnalyses] = useState([]);
  const [relation, setRelation] = useState(null);

  useEffect(() => { load(); }, [params.id]);

  async function load() {
    const supabase = createClient();
    const { data: rel } = await supabase.from("relations").select("*").eq("id", params.id).single();
    setRelation(rel);
    const { data } = await supabase
      .from("analyses")
      .select("*")
      .eq("relation_id", params.id)
      .order("created_at", { ascending: false });
    setAnalyses(data || []);
  }

  const rev = [...analyses].reverse();
  const diff = analyses.length >= 2 ? analyses[0].temperature - analyses[1].temperature : 0;

  return (
    <div className="py-4 pb-20">
      <div className="flex items-center justify-between mb-5">
        <button onClick={() => router.push("/dashboard")} className="text-sm text-gray-400">← 뒤로</button>
        <span className="font-bold text-sm">{relation?.nickname || ""} 변화 추적</span>
        <div className="w-10" />
      </div>

      {/* Chart */}
      {rev.length > 1 && (
        <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-3 animate-fadeUp">
          <p className="text-xs font-semibold text-gray-500 mb-3">온도 변화</p>
          <svg width="100%" viewBox={`0 0 ${Math.max(160, rev.length * 50)} 70`} style={{ overflow: "visible" }}>
            {rev.map((a, i, arr) => {
              const x = 16 + i * 45, y = 60 - (a.temperature / 100) * 50;
              return (
                <g key={a.id}>
                  {i > 0 && (
                    <line x1={16 + (i - 1) * 45} y1={60 - (arr[i - 1].temperature / 100) * 50} x2={x} y2={y} stroke="#e5e7eb" strokeWidth="1.5" />
                  )}
                  <circle cx={x} cy={y} r="4" fill={a.temperature > 70 ? "#ff6b6b" : a.temperature > 50 ? "#ffa94d" : "#9ca3af"} />
                  <text x={x} y={y - 10} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="600">{a.temperature}</text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Diff badge */}
      {analyses.length >= 2 && (
        <div className={`rounded-xl p-3 mb-3 flex items-center gap-2 animate-fadeUp animate-fadeUp-1 ${diff > 0 ? "bg-emerald-50" : "bg-red-50"}`}>
          <span className="text-sm">{diff > 0 ? "📈" : "📉"}</span>
          <div>
            <p className={`text-sm font-bold ${diff > 0 ? "text-emerald-600" : "text-signal-600"}`}>
              이전 대비 {diff > 0 ? "+" : ""}{diff}
            </p>
            <p className="text-xs text-gray-500">
              {diff > 5 ? "호감 신호 증가!" : diff < -5 ? "주의 필요" : "유지 중"}
            </p>
          </div>
        </div>
      )}

      {/* List */}
      <div className="grid gap-2">
        {analyses.map((a) => (
          <div
            key={a.id}
            onClick={() => router.push(`/result/${a.id}`)}
            className="bg-white rounded-xl p-3 border border-gray-100 cursor-pointer"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs font-semibold">
                  {new Date(a.created_at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}
                </p>
                <div className="flex gap-1 mt-1">
                  <span className="text-[10px] text-signal-600 bg-signal-50 px-2 py-0.5 rounded-full">{a.phase}</span>
                  <span className="text-[10px] text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">{a.attachment_type}</span>
                </div>
              </div>
              <span className={`text-xl font-extrabold ${a.temperature > 70 ? "text-signal-500" : a.temperature > 50 ? "text-orange-500" : "text-gray-500"}`}>
                {a.temperature}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
