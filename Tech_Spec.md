# Tech Spec — Vibe Prototype

## 1. Project Stack & Architecture

- Frontend: Next.js 14+ (App Router, TypeScript)
- Styling: Tailwind CSS + shadcn UI (minimal, composable components)
- Database & Auth: Supabase (Postgres, Auth, Realtime)
- AI Engine: OpenAI API (model: gpt-4o-mini — speed & cost optimized)
- Deployment: Vercel

설계 원칙: 가벼운 의존성, 컴포넌트 분리, 빠른 프로토타이핑과 배포를 우선시합니다.

## 2. DB Schema (Supabase / PostgreSQL)

아래 SQL은 Supabase에 바로 붙여서 테이블을 생성할 수 있는 스키마입니다.

```sql
-- 1. Users Table (Supabase Auth 연동)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  updated_at timestamp with time zone,
  full_name text,
  avatar_url text
);

-- 2. Tasks Table (덤프 인박스에서 파싱된 할 일)
create table tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  due_date timestamp with time zone,
  is_completed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  context_keywords text[] -- 프렙 팩 매칭을 위한 추출 키워드 배열
);

-- 3. Notes Table (사용자의 과거 기록/메모 - 프렙 팩 연결용)
create table notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  content text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

참고: Supabase 프로젝트에서 `pgcrypto` 확장 및 `auth` 스키마가 활성화되어 있어야 합니다 (`gen_random_uuid()` 사용).

## 3. Core AI Prompt (Dump Inbox Parsing)

API route: `app/api/dump/route.ts`의 시스템 메시지로 사용하세요. Claude 대신 OpenAI gpt-4o-mini를 호출할 때 동일한 시스템 프롬프트를 심어 파싱 기준으로 사용합니다.

```
역할: 사용자의 불완전하고 정제되지 않은 줄글 문장을 분석하여 구조화된 JSON 데이터로 변환하는 파싱 엔진.

[주의 사항]
1. 현재 시각은 시스템 시간(한국 시간 ISO)을 기준으로 계산할 것.
2. 사용자가 상대적인 시간(내일, 오늘 저녁, 목요일 등)을 말하면 구체적인 날짜와 시간(YYYY-MM-DD HH:mm)으로 계산할 것.
3. 문장에서 핵심 행동(Task)과 맥락 키워드(Context Keywords)를 분리할 것.

[반환 JSON 포맷 예시]
{
  "title": "A사 제안서 초안 작성하기",
  "due_date": "2026-06-09T14:00:00Z",
  "context_keywords": ["A사 제안서", "제안서 초안", "보고서"]
}
```

주의: 반환은 항상 엄격한 JSON (불필요한 텍스트 없이)로 해 주세요. 날짜/시간은 UTC 표준 ISO 형식으로 반환되어야 합니다.

## 4. Component Structure (UI/UX Component Map)

디렉토리 및 주요 파일 맵:

```
src/
├── app/
│   ├── layout.tsx         # 전체 다크모드/미니멀 테마 적용
│   └── page.tsx           # 메인 대시보드 (3단 스플릿 레이아웃 코디네이팅)
└── components/
    ├── top-nav/
    │   └── dump-inbox.tsx # ⚡ 덤프 인박스 (Input 창 및 전송 시 AI API 호출)
    ├── sidebar/
    │   └── auto-folders.tsx # 가상 폴더 트리 UI
    ├── focus-zone/
    │   ├── task-card.tsx  # 오늘의 Top 3 대시보드 카드 (스마트 프렙 팩 포함)
    │   └── smart-prep.tsx # 카드 하단에 렌더링될 연관 노트 칩(Chip) 컴포넌트
    └── context-panel/
        └── note-drawer.tsx # 우측 슬라이딩 노트 뷰어 패널
```

컴포넌트 지침:
- `dump-inbox.tsx`: 사용자 입력을 받고, 제출 시 `app/api/dump`로 POST 요청.
- `task-card.tsx`: `is_completed: false`이며 오늘 마감인 항목 중 상위 3개를 보여줌. 완료 시 애니메이션으로 제거.
- `smart-prep.tsx`: `context_keywords`와 `notes.title` 간의 단순 키워드 매칭으로 관련 노트를 칩 형태로 렌더링.
- `note-drawer.tsx`: 칩 클릭 시 우측에서 슬라이드 인, 노트 본문을 보여줌.

스타일 가이드: Tailwind + shadcn UI 컴포넌트로 통일. 최대한 컴포저블하고 접근성(aria)에 유의.

## 5. Vibe Coding Workflow & Prompts (클로드 활용 가이드)

아래 프롬프트 시퀀스를 클로드(혹은 LLM)에 차례대로 입력하며 개발을 진행하세요.

Step 1. 개발 환경 및 DB 셋업

프롬프트:
"Next.js 14 App Router와 Tailwind CSS, Supabase를 사용할 거야. Tech_Spec.md 파일의 DB Schema 챕터를 읽고, Supabase에 테이블을 생성할 수 있는 SQL 명령어와 이를 프로젝트에 연동할 supabaseClient.ts 파일을 만들어줘."

Step 2. AI 파싱 API 구현

프롬프트:
"사용자가 입력한 줄글을 파싱하는 app/api/dump/route.ts API를 만들고 싶어. Tech_Spec.md의 Core AI Prompt 규격을 사용해줘. OpenAI gpt-4o-mini 모델을 사용하고, 파싱된 결과를 받아 Supabase tasks 테이블에 자동으로 insert하는 비동기 핸들러 코드를 작성해줘."

Step 3. 메인 대시보드 및 Top 3 UI 구현

프롬프트:
"Shadcn UI와 Tailwind를 사용해 Tech_Spec.md에 묘사된 3단 스플릿 화면을 만들 거야. 중앙 영역(focus-zone)에는 오늘 마감인 일 중 is_completed: false인 항목 상위 3개만 거대한 카드 형태로 정렬해 줘. 카드가 완료되면 부드럽게 사라지는 애니메이션 효과를 넣어줘."

Step 4. 스마트 프렙 팩 인터랙션 구현

프롬프트:
"마지막으로 task-card.tsx 내부의 스마트 프렙 팩 기능을 구현해줘. 태스크의 context_keywords 배열과 데이터베이스 notes 테이블의 title을 비교(간단한 키워드 매칭)해서 연관된 노트들을 카드 밑에 칩 형태로 보여줘. 유저가 칩을 클릭하면 화면 우측에서 note-drawer.tsx 패널이 스르륵 열리며 노트 본문이 보이도록 컴포넌트 상태를 연결해줘."

---

원하시면 다음으로 실제 코드 파일들(supabase client 초기화, app/api/dump/route.ts 핸들러, dump-inbox 컴포넌트 스켈레톤)을 생성해 드립니다. 어떤 파일부터 만들까요?
