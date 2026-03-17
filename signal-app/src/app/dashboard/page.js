"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";

export default function DashboardPage() {
  const [relations, setRelations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRelations();
  }, []);

  async function loadRelations() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { window.location.href = "/login"; return; }

    const { data } = await supabase
      .from("relations")
      .select("*, analyses(id, temperature, phase, attachment_type, created_at)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setRelations(data || []);
    setLoading(false);
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">불러오는 중...</div>;
  }

  return (
    <div className="py-4 pb-20">
      <div className="flex justify-between items-center mb-5">
        <span className="font-extrabold text-base">💬 시그널</span>
        <Link href="/settings" className="text-gray-400 text-lg">⚙️</Link>
      </div>

      <h2 className="text-lg font-extrabold mb-1 animate-fadeUp">안녕하세요 👋</h2>
      <p className="text-sm text-gray-500 mb-5 animate-fadeUp animate-fadeUp-1">
        관계를 추가하고 AI 분석을 시작하세요
      </p>

      <Link
        href="/create"
        className="block w-full py-3 text-center bg-gradient-to-r from-signal-500 to-red-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-signal-500/20 mb-5 animate-fadeUp animate-fadeUp-2"
      >
        + 새 관계 추가하기
      </Link>

      {relations.length === 0 ? (
        <div className="text-center py-12 text-gray-400 animate-fadeUp animate-fadeUp-3">
          <div className="text-4xl mb-2">📊</div>
          <p className="text-sm">아직 등록된 관계가 없어요</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {relations.map((rel) => {
            const latest = rel.analyses?.[0];
            const tempColor = latest
              ? latest.temperature > 70 ? "text-signal-500" : latest.temperature > 50 ? "text-orange-500" : "text-gray-500"
              : "text-gray-300";

            return (
              <Link
                key={rel.id}
                href={latest ? `/result/${latest.id}` : `/input/${rel.id}`}
                className="block bg-white rounded-2xl p-4 border border-gray-100 shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-sm">{rel.nickname}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                        {rel.relation_type}
                      </span>
                      {rel.duration && (
                        <span className="text-xs text-gray-400">{rel.duration}</span>
                      )}
                    </div>
                  </div>
                  {latest ? (
                    <div className="text-right">
                      <div className={`text-2xl font-extrabold ${tempColor}`}>
                        {latest.temperature}
                      </div>
                      <div className="text-[10px] text-gray-400">{latest.phase}</div>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                      미분석
                    </span>
                  )}
                </div>
                {latest && (
                  <div className="flex gap-2 mt-3">
                    <Link
                      href={`/input/${rel.id}`}
                      className="flex-1 text-center text-xs py-2 border border-gray-200 rounded-lg text-gray-500"
                      onClick={(e) => e.stopPropagation()}
                    >
                      새 분석
                    </Link>
                    {rel.analyses?.length > 1 && (
                      <Link
                        href={`/history/${rel.id}`}
                        className="flex-1 text-center text-xs py-2 border border-gray-200 rounded-lg text-gray-500"
                        onClick={(e) => e.stopPropagation()}
                      >
                        히스토리
                      </Link>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
