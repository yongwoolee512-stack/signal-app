"use client";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex justify-between items-center py-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-signal-500 to-orange-400 flex items-center justify-center text-white text-sm">
            💬
          </div>
          <span className="font-extrabold text-base">시그널</span>
        </div>
        <Link
          href="/login"
          className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg font-medium"
        >
          로그인
        </Link>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 py-8 animate-fadeUp">
        <p className="text-[10px] font-bold tracking-[3px] text-signal-500 uppercase">
          AI Relationship Signal
        </p>
        <h1 className="text-3xl font-black leading-tight tracking-tight">
          카톡 대화로
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-signal-500 to-orange-400">
            관계의 온도
          </span>
          를
          <br />
          읽어드립니다
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          호감 · 거리두기 · 애착유형 · 주도권 분석
          <br />
          다음에 보낼 메시지까지 추천
        </p>
        <Link
          href="/login"
          className="mt-2 px-8 py-3 bg-gradient-to-r from-signal-500 to-red-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-signal-500/20"
        >
          무료로 분석하기 →
        </Link>
      </div>

      {/* Sample Card */}
      <div className="pb-8 animate-fadeUp animate-fadeUp-3">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-gray-400">샘플 분석 결과</span>
            <span className="text-xs font-semibold text-signal-500 bg-signal-50 px-3 py-1 rounded-full">
              관심 상승기
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { v: "78", l: "온도", c: "text-signal-500" },
              { v: "86%", l: "호감도", c: "text-emerald-500" },
              { v: "안정형", l: "애착", c: "text-violet-500" },
            ].map((x) => (
              <div key={x.l} className="bg-gray-50 rounded-lg p-2 text-center">
                <div className={`text-lg font-extrabold ${x.c}`}>{x.v}</div>
                <div className="text-[10px] text-gray-400">{x.l}</div>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-2">
            💡 <strong className="text-gray-900">추천:</strong> 가벼운 일상 메시지 → 48시간 후 만남 제안
          </div>
        </div>
      </div>
    </div>
  );
}
