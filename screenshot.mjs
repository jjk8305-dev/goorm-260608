const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1400, height: 900 });
  
  // 1. 로그인 페이지
  await page.goto('http://localhost:3000/auth/login', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'screenshot-login.png', fullPage: false });
  console.log('Login screenshot done');
  
  await browser.close();
})();
