# 🚀 시그널 앱 배포 가이드 (코딩 몰라도 OK)

이 문서를 위에서 아래로 따라하면 실제 서비스가 됩니다.
총 소요시간: 약 30~40분

---

## 📋 필요한 것 (전부 무료)

| 서비스 | 용도 | 가입 링크 |
|--------|------|-----------|
| GitHub | 코드 저장소 | https://github.com |
| Vercel | 웹 호스팅 (배포) | https://vercel.com |
| Supabase | 데이터베이스 + 로그인 | https://supabase.com |
| OpenAI | AI 분석 엔진 | https://platform.openai.com |

---

## STEP 1: GitHub에 코드 올리기 (5분)

### 1-1. GitHub 가입 & 저장소 만들기
1. https://github.com 접속 → 회원가입
2. 우측 상단 "+" 클릭 → "New repository"
3. 이름: `signal-app`
4. Public 선택 → "Create repository" 클릭

### 1-2. 코드 업로드
1. 만들어진 저장소 페이지에서 "uploading an existing file" 클릭
2. 다운받은 signal-app 폴더 안의 **모든 파일과 폴더**를 드래그 & 드롭
3. "Commit changes" 클릭

> 💡 또는 GitHub Desktop 앱을 쓰면 더 편합니다
> https://desktop.github.com 에서 다운로드

---

## STEP 2: Supabase 설정 (10분)

### 2-1. 프로젝트 만들기
1. https://supabase.com 접속 → GitHub로 로그인
2. "New Project" 클릭
3. 이름: `signal-app`
4. 비밀번호 설정 (기억해두세요)
5. Region: `Northeast Asia (Tokyo)` 선택 → "Create new project"
6. 2~3분 기다리기

### 2-2. 데이터베이스 테이블 만들기
1. 왼쪽 메뉴 "SQL Editor" 클릭
2. "New query" 클릭
3. `docs/supabase_schema.sql` 파일 내용을 **전체 복사** → 붙여넣기
4. "Run" 클릭
5. 초록색 "Success" 뜨면 완료!

### 2-3. 소셜 로그인 설정

**Google 로그인:**
1. https://console.cloud.google.com 접속
2. 새 프로젝트 생성
3. "API 및 서비스" → "사용자 인증 정보"
4. "OAuth 2.0 클라이언트 ID" 만들기
5. 승인된 리디렉션 URI에 추가:
   `https://[프로젝트ID].supabase.co/auth/v1/callback`
6. 클라이언트 ID와 시크릿 복사
7. Supabase → Authentication → Providers → Google
8. Client ID, Client Secret 붙여넣기 → Save

**카카오 로그인:**
1. https://developers.kakao.com 접속
2. 애플리케이션 추가
3. 플랫폼 → Web → 사이트 도메인 추가:
   `https://[프로젝트ID].supabase.co`
4. 카카오 로그인 활성화
5. Redirect URI 추가:
   `https://[프로젝트ID].supabase.co/auth/v1/callback`
6. REST API 키, Client Secret 복사
7. Supabase → Authentication → Providers → Kakao
8. 붙여넣기 → Save

### 2-4. API 키 확인
1. Supabase → Settings → API
2. 아래 3개를 메모장에 복사해두세요:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGci...` 로 시작하는 긴 문자열
   - **service_role key**: `eyJhbGci...` (이건 절대 공개하면 안 됨!)

---

## STEP 3: OpenAI API 키 발급 (3분)

1. https://platform.openai.com 접속 → 가입
2. 우측 상단 프로필 → "API keys"
3. "Create new secret key" 클릭
4. 이름: `signal-app`
5. 생성된 키 복사 (sk-로 시작) → 메모장에 저장

> ⚠️ 이 키는 한 번만 보여줍니다. 꼭 복사해두세요!
> 💰 OpenAI는 사용량 기반 과금입니다. 분석 1회당 약 50~100원 정도.
> 처음 가입하면 $5 무료 크레딧을 줍니다.

---

## STEP 4: Vercel에 배포하기 (5분)

### 4-1. Vercel 연결
1. https://vercel.com 접속 → GitHub로 로그인
2. "Add New..." → "Project"
3. GitHub 저장소 목록에서 `signal-app` 선택 → "Import"

### 4-2. 환경 변수 입력
"Environment Variables" 섹션에서 하나씩 추가:

| 변수 이름 | 값 |
|-----------|-----|
| `OPENAI_API_KEY` | sk-로 시작하는 키 |
| `OPENAI_MODEL` | gpt-4o |
| `NEXT_PUBLIC_SUPABASE_URL` | https://xxxxx.supabase.co |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | eyJhbGci... (anon 키) |
| `SUPABASE_SERVICE_ROLE_KEY` | eyJhbGci... (service role 키) |
| `NEXT_PUBLIC_APP_URL` | (배포 후 URL 넣기, 일단 비워둬도 됨) |

### 4-3. 배포
1. "Deploy" 클릭
2. 2~3분 기다리기
3. 초록색 체크 + URL이 나오면 **배포 완료!** 🎉

### 4-4. 배포 URL 업데이트
1. Vercel에서 나온 URL 복사 (예: `https://signal-app-xxxx.vercel.app`)
2. Vercel → Settings → Environment Variables
3. `NEXT_PUBLIC_APP_URL` 값을 이 URL로 수정
4. Supabase → Authentication → URL Configuration
5. Site URL에도 이 URL 입력

---

## STEP 5: 확인 & 테스트 (5분)

1. 배포된 URL 접속
2. "무료로 분석하기" 클릭
3. 카카오 또는 Google 로그인
4. 관계 생성 → 대화 붙여넣기 → 분석 실행
5. 결과가 나오면 **완성!** 🎊

---

## 🔧 자주 발생하는 문제

### "로그인이 안 돼요"
→ Supabase Authentication Providers에서 Google/Kakao 설정 확인
→ Redirect URI가 정확한지 확인

### "분석 버튼 누르면 에러가 나요"
→ Vercel에서 OPENAI_API_KEY가 제대로 입력됐는지 확인
→ OpenAI 크레딧이 남아있는지 확인

### "데이터가 저장이 안 돼요"
→ Supabase SQL Editor에서 스키마를 다시 실행
→ RLS 정책이 제대로 만들어졌는지 확인

### 배포 후 수정하고 싶을 때
→ GitHub에서 파일 수정 → Vercel이 자동으로 재배포합니다

---

## 📊 운영 시 체크리스트

- [ ] OpenAI 사용량 모니터링 (월 예산 설정 추천)
- [ ] Supabase 무료 플랜 제한 확인 (500MB DB, 50K 월간 요청)
- [ ] Vercel 무료 플랜으로 시작, 사용자 많아지면 Pro 전환
- [ ] 주 1회 피드백 데이터 확인 → 프롬프트 개선

---

## 💰 예상 비용 (초기)

| 항목 | 비용 |
|------|------|
| Vercel 호스팅 | 무료 (월 100GB) |
| Supabase DB | 무료 (500MB) |
| OpenAI API | 분석 1회당 약 50~100원 |
| 도메인 (선택) | 연 1~2만원 |

**월 1,000회 분석 기준: 약 5~10만원**

---

## 🔜 다음 단계

1. 커스텀 도메인 연결 (예: signal-app.kr)
2. 무료/유료 분기 추가 (Stripe 결제 연동)
3. 프롬프트 개선 (피드백 데이터 기반)
4. 푸시 알림 (PWA 또는 앱 전환)

궁금한 거 있으면 언제든 물어보세요!
