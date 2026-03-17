-- ═══════════════════════════════════════════════════
-- 시그널 MVP — Supabase 데이터베이스 스키마
-- Supabase SQL Editor에 이 내용을 그대로 복사 붙여넣기하세요
-- ═══════════════════════════════════════════════════

-- 1. 관계 테이블
create table public.relations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  nickname text not null,
  relation_type text not null default '썸',
  duration text,
  last_meet text,
  contact_freq text,
  concern text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. 분석 결과 테이블
create table public.analyses (
  id uuid default gen_random_uuid() primary key,
  relation_id uuid references public.relations(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,

  -- 핵심 지표
  temperature integer not null,
  phase text not null,
  phase_description text,
  risk_level text,
  stance text,

  -- 가능성 점수
  interest integer,
  distancing integer,
  confusion integer,

  -- 애착유형
  attachment_type text,
  attachment_description text,
  attachment_scores jsonb,

  -- 주도권
  initiative text,

  -- 신호 분석
  positive_signals jsonb,
  negative_signals jsonb,
  signals jsonb,

  -- 위험도/행동
  risks jsonb,
  do_list jsonb,
  dont_list jsonb,
  actions jsonb,

  -- 추천 메시지
  messages jsonb,

  -- 메타
  confidence integer,
  reasoning text,
  prompt_version text,
  model text,
  raw_input text,

  created_at timestamptz default now() not null
);

-- 3. 피드백 테이블 (분석 품질 개선용)
create table public.feedback (
  id uuid default gen_random_uuid() primary key,
  analysis_id uuid references public.analyses(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  rating text not null, -- 'accurate', 'somewhat', 'wrong'
  comment text,
  created_at timestamptz default now() not null
);

-- 4. 인덱스
create index idx_relations_user on public.relations(user_id);
create index idx_analyses_relation on public.analyses(relation_id);
create index idx_analyses_user on public.analyses(user_id);
create index idx_analyses_created on public.analyses(created_at desc);
create index idx_feedback_analysis on public.feedback(analysis_id);

-- 5. RLS (Row Level Security) 정책
alter table public.relations enable row level security;
alter table public.analyses enable row level security;
alter table public.feedback enable row level security;

-- 사용자는 자기 데이터만 접근 가능
create policy "Users can read own relations"
  on public.relations for select
  using (auth.uid() = user_id);

create policy "Users can insert own relations"
  on public.relations for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own relations"
  on public.relations for delete
  using (auth.uid() = user_id);

create policy "Users can read own analyses"
  on public.analyses for select
  using (auth.uid() = user_id);

create policy "Users can insert own analyses"
  on public.analyses for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own analyses"
  on public.analyses for delete
  using (auth.uid() = user_id);

create policy "Users can manage own feedback"
  on public.feedback for all
  using (auth.uid() = user_id);

-- 6. updated_at 자동 갱신
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger relations_updated_at
  before update on public.relations
  for each row execute function update_updated_at();
