const { chromium } = require('C:/Users/정보보안센터장/AppData/Roaming/npm/node_modules/playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });

  // 1. 로그인 페이지
  await page.goto('http://localhost:3000/auth/login', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'screenshot-login.png' });
  console.log('1. login page done');

  // 2. 회원가입으로 토글된 화면
  await page.click('button:has-text("회원가입")');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'screenshot-signup.png' });
  console.log('2. signup toggle done');

  // 3. 로그인 시도 에러 (잘못된 자격증명)
  await page.click('button:has-text("로그인")');
  await page.waitForTimeout(200);
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'wrongpassword');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(4000); // Supabase 응답 대기
  await page.screenshot({ path: 'screenshot-login-error.png' });
  console.log('3. login error done');

  // 4. 메인 대시보드 UI를 직접 HTML로 렌더링해서 보여주기
  await page.setContent(`
<!DOCTYPE html>
<html lang="ko" class="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Vibe — Dashboard Preview</title>
  <style>
    *, ::before, ::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --background: hsl(222, 20%, 8%);
      --foreground: hsl(210, 30%, 94%);
      --card: hsl(222, 18%, 11%);
      --border: hsl(215, 20%, 18%);
      --input: hsl(215, 20%, 15%);
      --muted: hsl(217, 18%, 15%);
      --muted-fg: hsl(215, 16%, 52%);
      --accent: hsl(215, 18%, 16%);
      --primary: hsl(210, 30%, 94%);
      --primary-fg: hsl(222, 20%, 8%);
      --ring: hsl(215, 25%, 40%);
    }
    html, body { background: var(--background); color: var(--foreground); height: 100vh; overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-font-smoothing: antialiased; }

    /* Layout */
    .app { display: flex; flex-direction: column; height: 100vh; }

    /* TopNav */
    .topnav { flex-shrink: 0; border-bottom: 1px solid var(--border); padding: 10px 20px;
      display: flex; align-items: center; gap: 16px; }
    .logo { font-weight: 700; font-size: 15px; display: flex; align-items: center; gap: 6px; white-space: nowrap; }
    .logo-icon { font-size: 18px; }
    .dump-wrap { flex: 1; display: flex; gap: 8px; align-items: center; }
    .dump-input { flex: 1; background: var(--input); border: 1px solid var(--border); border-radius: 8px;
      padding: 8px 14px; color: var(--foreground); font-size: 13px; }
    .dump-input::placeholder { color: var(--muted-fg); }
    .dump-btn { background: var(--primary); color: var(--primary-fg); border: none; border-radius: 8px;
      padding: 8px 16px; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap; display: flex; align-items: center; gap: 4px; }
    .user-email { font-size: 11px; color: var(--muted-fg); white-space: nowrap; }

    /* Body */
    .body { display: flex; flex: 1; overflow: hidden; }

    /* Sidebar */
    .sidebar { width: 208px; flex-shrink: 0; border-right: 1px solid var(--border); overflow-y: auto; padding: 16px 12px; }
    .sidebar-section { margin-bottom: 24px; }
    .sidebar-label { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--muted-fg); padding: 0 8px; margin-bottom: 8px; }
    .folder-item { display: flex; align-items: center; justify-content: space-between; padding: 6px 8px;
      border-radius: 6px; font-size: 12px; color: var(--muted-fg); cursor: default; }
    .folder-item.active { background: var(--accent); color: var(--foreground); }
    .folder-item:not(.active):hover { background: var(--accent); color: var(--foreground); }
    .folder-left { display: flex; align-items: center; gap: 6px; }
    .folder-count { font-size: 9px; background: var(--muted); color: var(--muted-fg);
      border-radius: 999px; padding: 2px 6px; font-weight: 500; }
    .note-item { display: flex; align-items: center; gap: 6px; padding: 6px 8px; border-radius: 6px;
      font-size: 12px; color: var(--muted-fg); cursor: default; }
    .note-item:hover { background: var(--accent); color: var(--foreground); }

    /* Main */
    .main { flex: 1; overflow-y: auto; padding: 40px 24px; }
    .focus-container { max-width: 640px; margin: 0 auto; }
    .focus-header { margin-bottom: 32px; }
    .focus-header h1 { font-size: 22px; font-weight: 600; color: var(--foreground); letter-spacing: -0.02em; }
    .focus-header p { font-size: 13px; color: var(--muted-fg); margin-top: 4px; }

    /* Task Card */
    .task-card { border: 1px solid; border-radius: 16px; padding: 20px; margin-bottom: 16px; display: flex; gap: 16px; }
    .task-card.rank1 { background: linear-gradient(135deg, rgba(245,158,11,0.08), transparent); border-color: rgba(245,158,11,0.3); }
    .task-card.rank2 { background: linear-gradient(135deg, rgba(14,165,233,0.08), transparent); border-color: rgba(14,165,233,0.2); }
    .task-card.rank3 { background: linear-gradient(135deg, rgba(139,92,246,0.08), transparent); border-color: rgba(139,92,246,0.2); }
    .checkbox { width: 20px; height: 20px; border-radius: 50%; border: 2px solid rgba(148,163,184,0.4); flex-shrink: 0; margin-top: 2px; cursor: pointer; }
    .task-body { flex: 1; min-width: 0; }
    .rank-label { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted-fg); margin-bottom: 4px; }
    .task-title { font-size: 17px; font-weight: 600; color: var(--foreground); line-height: 1.4; }
    .task-due { font-size: 11px; color: var(--muted-fg); margin-top: 4px; }
    .smart-prep { margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06); }
    .smart-label { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted-fg); margin-bottom: 8px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { display: flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; font-size: 11px;
      background: var(--accent); border: 1px solid var(--border); color: var(--muted-fg); cursor: pointer; }
    .chip:hover { border-color: var(--ring); color: var(--foreground); }

    /* Note Drawer */
    .drawer { position: fixed; right: 0; top: 0; height: 100%; width: 380px; background: var(--card);
      border-left: 1px solid var(--border); box-shadow: -20px 0 60px rgba(0,0,0,0.4);
      display: flex; flex-direction: column; z-index: 50; }
    .drawer-header { padding: 24px; border-bottom: 1px solid var(--border); }
    .drawer-meta { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted-fg); margin-bottom: 6px; }
    .drawer-title { font-size: 15px; font-weight: 600; color: var(--foreground); }
    .drawer-body { flex: 1; overflow-y: auto; padding: 20px 24px; }
    .drawer-content { font-size: 13px; color: rgba(210,220,235,0.85); line-height: 1.7; white-space: pre-wrap; }
    .drawer-close { position: absolute; top: 20px; right: 20px; color: var(--muted-fg); cursor: pointer;
      background: none; border: none; font-size: 18px; padding: 4px 8px; border-radius: 4px; }
    .empty-state { text-align: center; padding: 80px 0; }
    .empty-emoji { font-size: 48px; margin-bottom: 12px; }
    .empty-title { font-size: 15px; font-weight: 600; margin-bottom: 6px; }
    .empty-desc { font-size: 13px; color: var(--muted-fg); }
  </style>
</head>
<body>
<div class="app">
  <!-- Top Nav -->
  <header class="topnav">
    <div class="logo"><span class="logo-icon">⚡</span> Vibe</div>
    <div class="dump-wrap">
      <input class="dump-input" placeholder="뭐든 여기에 덤프하세요... (예: 내일 오후 2시까지 A사 제안서 초안 작성해야 함)" value="">
      <button class="dump-btn">추가 <span style="opacity:0.5;font-size:11px;">⌘↵</span></button>
    </div>
    <div class="user-email">demo@vibe.app</div>
  </header>

  <!-- Body -->
  <div class="body">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-section">
        <div class="sidebar-label">할 일</div>
        <div class="folder-item active"><div class="folder-left"><span>📅</span><span>오늘</span></div><span class="folder-count">3</span></div>
        <div class="folder-item"><div class="folder-left"><span>📆</span><span>이번 주</span></div><span class="folder-count">5</span></div>
        <div class="folder-item"><div class="folder-left"><span>🗓️</span><span>나중에</span></div><span class="folder-count">2</span></div>
        <div class="folder-item"><div class="folder-left"><span>✅</span><span>완료됨</span></div><span class="folder-count">7</span></div>
      </div>
      <div class="sidebar-section">
        <div class="sidebar-label">메모 (3)</div>
        <div class="note-item"><span>📝</span><span>A사 제안서 참고자료</span></div>
        <div class="note-item"><span>📝</span><span>분기 보고서 양식</span></div>
        <div class="note-item"><span>📝</span><span>팀 스프린트 플래닝</span></div>
      </div>
    </aside>

    <!-- Main -->
    <main class="main">
      <div class="focus-container">
        <div class="focus-header">
          <h1>오늘의 포커스</h1>
          <p>오늘 마감 3개의 할 일이 있습니다.</p>
        </div>

        <!-- Task 1 -->
        <div class="task-card rank1">
          <div class="checkbox"></div>
          <div class="task-body">
            <div class="rank-label">🔥 TOP 1</div>
            <div class="task-title">A사 제안서 초안 작성하기</div>
            <div class="task-due">마감: 6월 8일 오후 02:00</div>
            <div class="smart-prep">
              <div class="smart-label">스마트 프렙</div>
              <div class="chips">
                <div class="chip">📎 A사 제안서 참고자료</div>
                <div class="chip">📎 분기 보고서 양식</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Task 2 -->
        <div class="task-card rank2">
          <div class="checkbox"></div>
          <div class="task-body">
            <div class="rank-label">⚡ TOP 2</div>
            <div class="task-title">팀 스프린트 회의 자료 준비</div>
            <div class="task-due">마감: 6월 8일 오후 04:00</div>
            <div class="smart-prep">
              <div class="smart-label">스마트 프렙</div>
              <div class="chips">
                <div class="chip">📎 팀 스프린트 플래닝</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Task 3 -->
        <div class="task-card rank3">
          <div class="checkbox"></div>
          <div class="task-body">
            <div class="rank-label">📌 TOP 3</div>
            <div class="task-title">분기 보고서 데이터 취합</div>
            <div class="task-due">마감: 6월 8일 오후 06:00</div>
          </div>
        </div>
      </div>
    </main>

    <!-- Note Drawer (open state) -->
    <div class="drawer">
      <button class="drawer-close">✕</button>
      <div class="drawer-header">
        <div class="drawer-meta">메모</div>
        <div class="drawer-title">A사 제안서 참고자료</div>
      </div>
      <div class="drawer-body">
        <div class="drawer-content">2024년 A사 미팅 내용 요약

예산 규모: 5억원 (협의 가능)
착수 예정: Q3 2024년
담당자: 김OO 팀장 (010-xxxx-xxxx)

주요 요구사항:
- 클라우드 마이그레이션 전략 수립
- 기존 레거시 시스템과 연동 방안
- 보안 및 컴플라이언스 요구사항 충족
- 단계별 마이그레이션 로드맵

다음 미팅: 6월 15일 오전 10시
장소: A사 본사 회의실 3층</div>
      </div>
    </div>
  </div>
</div>
</body>
</html>
  `);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'screenshot-dashboard.png' });
  console.log('4. dashboard done');

  await browser.close();
  console.log('All screenshots saved.');
})();
