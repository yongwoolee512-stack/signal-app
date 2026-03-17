# 💬 시그널 — AI 관계 분석 서비스

카카오톡 대화 로그를 분석해서 관계의 현재 상태를 진단하고, 다음 행동까지 추천하는 AI 서비스입니다.

## 주요 기능

- 🌡️ **관계 온도 측정** — 0~100점으로 현재 관계 상태 수치화
- 📡 **신호 분석** — 답장속도, 질문빈도, 감정표현 등 6가지 신호 감지
- 🧩 **애착유형 추정** — 안정형/불안형/회피형 분석
- ⚠️ **위험도 경고** — 과투자, 추궁, 감정과잉 패턴 감지
- 📋 **액션 플랜** — 지금/3일/7일 단위 구체적 행동 추천
- 💬 **추천 메시지** — 상황에 맞는 3가지 톤의 메시지 생성
- 📈 **변화 추적** — 분석 히스토리와 온도 변화 추이

## 기술 스택

- **Frontend**: Next.js 14 + Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: OpenAI GPT-4o (Structured Outputs)
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (Google, Kakao)
- **Hosting**: Vercel

## 시작하기

```bash
npm install
cp .env.example .env.local
# .env.local에 API 키 입력
npm run dev
```

자세한 배포 방법은 [docs/DEPLOY_GUIDE.md](docs/DEPLOY_GUIDE.md) 참고

## 라이선스

MIT
