"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

const TYPES = ["썸", "연인", "재회 시도", "소개팅 후", "연락 끊김"];
const FREQS = ["매일", "2~3일에 한 번", "일주일에 한 번", "거의 안 함"];

export default function CreatePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nickname: "", relation_type: "썸", duration: "",
    last_meet: "", contact_freq: "", concern: "",
  });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  async function handleCreate() {
    if (!form.nickname.trim()) return;
    setSaving(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("relations")
      .insert({ ...form, user_id: user.id })
      .select()
      .single();

    if (data) {
      router.push(`/input/${data.id}`);
    } else {
      console.error(error);
      setSaving(false);
    }
  }

  return (
    <div className="py-4 pb-20">
      <div className="flex items-center justify-between mb-5">
        <button onClick={() => router.back()} className="text-sm text-gray-400">← 뒤로</button>
        <span className="font-bold text-sm">관계 생성</span>
        <div className="w-10" />
      </div>

      <div className="grid gap-4 animate-fadeUp">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">상대 이름 / 닉네임 *</label>
          <input
            value={form.nickname}
            onChange={(e) => set("nickname", e.target.value)}
            placeholder="예: 지수"
            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-signal-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-2">관계 유형</label>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => set("relation_type", t)}
                className={`px-4 py-2 rounded-full text-xs border-2 transition
                  ${form.relation_type === t
                    ? "border-signal-500 bg-signal-50 text-signal-600 font-bold"
                    : "border-gray-200 text-gray-500"
                  }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">만난 기간</label>
            <input value={form.duration} onChange={(e) => set("duration", e.target.value)}
              placeholder="예: 3개월"
              className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-signal-400" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">최근 만남</label>
            <input value={form.last_meet} onChange={(e) => set("last_meet", e.target.value)}
              placeholder="예: 3일 전"
              className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-signal-400" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-2">최근 연락 빈도</label>
          <div className="flex flex-wrap gap-2">
            {FREQS.map((f) => (
              <button
                key={f}
                onClick={() => set("contact_freq", f)}
                className={`px-3 py-2 rounded-full text-xs border-2 transition
                  ${form.contact_freq === f
                    ? "border-orange-400 bg-orange-50 text-orange-600 font-bold"
                    : "border-gray-200 text-gray-500"
                  }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">현재 고민 한 줄</label>
          <input value={form.concern} onChange={(e) => set("concern", e.target.value)}
            placeholder="예: 답장이 점점 늦어져요"
            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-signal-400" />
        </div>

        <button
          onClick={handleCreate}
          disabled={!form.nickname.trim() || saving}
          className={`w-full py-3 rounded-xl font-bold text-sm text-white transition
            ${form.nickname.trim() && !saving
              ? "bg-gradient-to-r from-signal-500 to-red-500 shadow-lg shadow-signal-500/20"
              : "bg-gray-300"
            }`}
        >
          {saving ? "저장 중..." : "다음: 대화 입력 →"}
        </button>
      </div>
    </div>
  );
}
