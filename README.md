# ⚡ Vibe — 생각을 행동으로

> 불완전한 줄글을 덤프하면 AI가 구조화된 할 일로 정리해주는 미니멀 태스크 관리 앱

![로그인 화면](screenshot-login.png)

---

## 주요 기능

- **덤프 인박스** — 자연어로 생각을 쏟아내면 GPT-4o-mini가 제목·마감일·키워드로 파싱
- **오늘의 포커스** — 오늘 마감인 항목 중 상위 3개를 대형 카드로 표시, 완료 시 페이드아웃 애니메이션
- **스마트 프렙** — 태스크 키워드와 메모 제목을 자동 매칭해 관련 메모를 칩(Chip)으로 표시
- **노트 드로어** — 칩 클릭 시 우측에서 슬라이드 인되는 메모 뷰어
- **가상 폴더** — 오늘 / 이번 주 / 나중에 / 완료됨 카테고리 자동 분류
- **이메일 인증** — Supabase Auth 기반 회원가입 / 로그인 / 매직링크

---

## 스크린샷

| 로그인 | 메인 대시보드 (노트 드로어 오픈) |
|--------|-------------------------------|
| ![로그인](screenshot-login.png) | ![대시보드](screenshot-dashboard.png) |

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | Next.js 14 (App Router, TypeScript) |
| Styling | Tailwind CSS |
| Auth & DB | Supabase (Postgres, Auth, Realtime) |
| AI | OpenAI GPT-4o-mini |
| Deployment | Vercel |

---

## 시작하기

### 사전 요구사항

- Node.js 18+
- [Supabase](https://app.supabase.com) 프로젝트
- [OpenAI API](https://platform.openai.com/api-keys) 키

### 1. 저장소 클론

```bash
git clone https://github.com/your-username/vibe-prototype.git
cd vibe-prototype
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 환경변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열고 아래 값을 채웁니다.

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPENAI_API_KEY=sk-...
```

> Supabase 대시보드 → Project Settings → API에서 URL과 anon key를 확인할 수 있습니다.

### 4. Supabase DB 초기화

Supabase 대시보드 → **SQL Editor**에 [supabase/schema.sql](supabase/schema.sql) 전체 내용을 붙여넣고 실행합니다.

스키마에 포함된 내용:
- `profiles` / `tasks` / `notes` 테이블 생성
- Row Level Security (RLS) 정책 설정
- 신규 가입 시 프로필 자동 생성 트리거

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속 → 로그인 후 사용

---

## 프로젝트 구조

```
├── supabase/
│   └── schema.sql              # DB 스키마 + RLS 정책
├── middleware.ts                # Supabase 세션 갱신 + 인증 가드
└── src/
    ├── types/index.ts           # Task, Note, Profile 타입
    ├── lib/
    │   ├── utils.ts             # cn(), formatKoreanDate(), matchKeywords()
    │   └── supabase/
    │       ├── server.ts        # 서버 컴포넌트용 클라이언트
    │       └── client.ts        # 브라우저 컴포넌트용 클라이언트
    ├── app/
    │   ├── layout.tsx           # 루트 레이아웃 (다크모드)
    │   ├── page.tsx             # 메인 대시보드 (서버 컴포넌트)
    │   ├── auth/
    │   │   ├── login/page.tsx   # 로그인 · 회원가입
    │   │   └── callback/route.ts# 매직링크 콜백
    │   └── api/dump/route.ts    # AI 파싱 API (gpt-4o-mini → Supabase)
    └── components/
        ├── top-nav/dump-inbox.tsx       # 덤프 인박스 (⌘↵ 단축키)
        ├── sidebar/auto-folders.tsx     # 가상 폴더 트리
        ├── focus-zone/
        │   ├── focus-zone.tsx           # 상태 코디네이터
        │   ├── task-card.tsx            # Top 3 카드 + 완료 애니메이션
        │   └── smart-prep.tsx           # 키워드 매칭 노트 칩
        └── context-panel/note-drawer.tsx# 우측 슬라이딩 메모 뷰어
```

---

## 덤프 인박스 사용법

입력창에 자연어로 할 일을 입력하고 **추가** 버튼 또는 **⌘↵ (Ctrl+Enter)** 를 누르세요.

```
예시 입력:
"내일 오후 2시까지 A사 제안서 초안 작성해야 함"
"목요일 오전에 팀 스프린트 회의 준비"
"다음 주 금요일까지 분기 보고서 데이터 취합"
```

AI가 자동으로 파싱합니다:

```json
{
  "title": "A사 제안서 초안 작성하기",
  "due_date": "2026-06-09T05:00:00Z",
  "context_keywords": ["A사 제안서", "제안서 초안", "보고서"]
}
```

---

## 테스트용 메모 추가

Supabase Table Editor → `notes` 테이블에 아래 데이터를 삽입하면 스마트 프렙 기능을 바로 확인할 수 있습니다.

```sql
INSERT INTO notes (user_id, title, content) VALUES
  ('<your-user-id>', 'A사 제안서 참고자료', '2024년 A사 미팅 내용 요약: 예산 5억, Q3 착수 예정...'),
  ('<your-user-id>', '분기 보고서 양식', '매 분기 말 제출. 형식: 표지, 요약, 본문, 첨부...'),
  ('<your-user-id>', '팀 스프린트 플래닝', '2주 단위 스프린트, 월요일 계획, 금요일 회고...');
```

> `user_id`는 Supabase → Authentication → Users에서 가입한 계정의 UUID를 확인하세요.

---

## Vercel 배포

```bash
# Vercel CLI로 배포
npm i -g vercel
vercel
```

Vercel 대시보드 → **Environment Variables**에 `.env.local`과 동일한 세 가지 변수를 추가합니다.

---

## 라이선스

MIT
