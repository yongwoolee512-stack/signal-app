"use client";
import Link from "next/link";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
  const handleLogin = async (provider) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider, // 'google' or 'kakao'
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) console.error("Login error:", error);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5">
      <div className="text-center animate-fadeUp">
        <div className="text-4xl mb-3">💬</div>
        <h2 className="text-xl font-extrabold tracking-tight">
          시그널에 오신 걸 환영해요
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          로그인하고 관계 분석을 시작하세요
        </p>
      </div>

      <div className="w-full max-w-xs grid gap-3 animate-fadeUp animate-fadeUp-2">
        <button
          onClick={() => handleLogin("kakao")}
          className="w-full py-3 bg-[#FEE500] rounded-xl text-sm font-bold text-[#3C1E1E] flex items-center justify-center gap-2"
        >
          💬 카카오로 시작하기
        </button>
        <button
          onClick={() => handleLogin("google")}
          className="w-full py-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
        >
          Google로 시작하기
        </button>
      </div>

      <Link href="/" className="text-sm text-gray-400 mt-4">
        ← 홈으로
      </Link>
    </div>
  );
}
