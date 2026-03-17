"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function SettingsPage() {
  const router = useRouter();
  const [confirm, setConfirm] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete(type) {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (type === "analyses") {
      await supabase.from("analyses").delete().eq("user_id", user.id);
    } else if (type === "relations") {
      await supabase.from("analyses").delete().eq("user_id", user.id);
      await supabase.from("relations").delete().eq("user_id", user.id);
    } else if (type === "account") {
      await supabase.from("analyses").delete().eq("user_id", user.id);
      await supabase.from("relations").delete().eq("user_id", user.id);
      await supabase.auth.signOut();
      router.push("/");
      return;
    }

    setConfirm(null);
    setLoading(false);
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <div className="py-4 pb-20">
      <div className="flex items-center justify-between mb-5">
        <button onClick={() => router.push("/dashboard")} className="text-sm text-gray-400">← 뒤로</button>
        <span className="font-bold text-sm">설정</span>
        <div className="w-10" />
      </div>

      <div className="grid gap-3 animate-fadeUp">
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <p className="text-sm font-bold">계정 정보</p>
          <p className="text-xs text-gray-500 mt-1">로그인된 계정</p>
        </div>

        <div
          onClick={() => setConfirm("analyses")}
          className="bg-white rounded-xl p-4 border border-gray-100 cursor-pointer flex justify-between items-center"
        >
          <div>
            <p className="text-sm font-medium">분석 기록 전체 삭제</p>
            <p className="text-xs text-gray-400 mt-0.5">모든 분석 결과를 삭제합니다</p>
          </div>
          <span className="text-xs text-signal-500">삭제</span>
        </div>

        <div
          onClick={() => setConfirm("relations")}
          className="bg-white rounded-xl p-4 border border-gray-100 cursor-pointer flex justify-between items-center"
        >
          <div>
            <p className="text-sm font-medium">관계 데이터 전체 삭제</p>
            <p className="text-xs text-gray-400 mt-0.5">모든 관계와 분석 기록을 삭제합니다</p>
          </div>
          <span className="text-xs text-signal-500">삭제</span>
        </div>

        <div
          onClick={() => setConfirm("account")}
          className="bg-white rounded-xl p-4 border border-gray-100 cursor-pointer flex justify-between items-center"
        >
          <div>
            <p className="text-sm font-medium text-signal-600">계정 삭제</p>
            <p className="text-xs text-gray-400 mt-0.5">모든 데이터가 영구 삭제됩니다</p>
          </div>
          <span className="text-xs text-signal-500">→</span>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-3 border border-gray-200 rounded-xl text-sm text-gray-500 font-medium"
        >
          로그아웃
        </button>
      </div>

      {/* Confirm Modal */}
      {confirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-xs w-full text-center">
            <p className="text-2xl mb-2">⚠️</p>
            <p className="text-base font-bold mb-1">정말 삭제할까요?</p>
            <p className="text-xs text-gray-500 mb-5">이 작업은 되돌릴 수 없습니다</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500"
              >
                취소
              </button>
              <button
                onClick={() => handleDelete(confirm)}
                disabled={loading}
                className="flex-1 py-2.5 bg-signal-500 rounded-xl text-sm text-white font-bold"
              >
                {loading ? "삭제 중..." : "삭제"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
