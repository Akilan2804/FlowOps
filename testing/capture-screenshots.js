import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = path.resolve('..', 'linkedin_media');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function capture() {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  // 1. Desktop Context (1440x900 Retina 2x)
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  // Inject authenticated session into localStorage
  await context.addInitScript(() => {
    const sessionData = {
      access_token: 'valid-mock-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: 9999999999,
      refresh_token: 'fake-refresh',
      user: {
        id: 'd9b736b4-2e55-46a7-8898-132d75f68b8b',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'alex.vance@flowops.io',
        app_metadata: { provider: 'email' },
        user_metadata: { full_name: 'Alex Vance', role: 'ADMIN' },
        created_at: '2026-01-01T00:00:00.000Z'
      }
    };
    const cachedUser = {
      id: 'd9b736b4-2e55-46a7-8898-132d75f68b8b',
      orgId: 'd9b736b4-2e55-46a7-8898-132d75f68b8b',
      email: 'alex.vance@flowops.io',
      fullName: 'Alex Vance',
      role: 'ADMIN',
      status: 'ACTIVE',
      createdAt: '2026-01-01T00:00:00.000Z'
    };

    localStorage.setItem('sb-prbuwwmzhxtpocfswezk-auth-token', JSON.stringify(sessionData));
    localStorage.setItem('flowops_user_cache', JSON.stringify(cachedUser));
  });

  const page = await context.newPage();

  // 1. Executive Dashboard
  console.log('Capturing 01_FlowOps_ExecutiveDashboard.png...');
  await page.goto('http://localhost:5173/');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '01_FlowOps_ExecutiveDashboard.png'), fullPage: false });

  // 2. Tasks & Kanban Board
  console.log('Capturing 02_FlowOps_KanbanTasks.png...');
  await page.goto('http://localhost:5173/tasks');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '02_FlowOps_KanbanTasks.png'), fullPage: false });

  // 3. Analytics Hub
  console.log('Capturing 03_FlowOps_AnalyticsHub.png...');
  await page.goto('http://localhost:5173/analytics');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '03_FlowOps_AnalyticsHub.png'), fullPage: false });

  // 4. Projects Hub
  console.log('Capturing 04_FlowOps_ProjectsPage.png...');
  await page.goto('http://localhost:5173/projects');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_FlowOps_ProjectsPage.png'), fullPage: false });

  // 5. Clean Login Page (Unauthenticated context)
  const loginContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const loginPage = await loginContext.newPage();
  console.log('Capturing 05_FlowOps_LoginPage.png...');
  await loginPage.goto('http://localhost:5173/login');
  await loginPage.waitForTimeout(1000);
  await loginPage.screenshot({ path: path.join(OUTPUT_DIR, '05_FlowOps_LoginPage.png'), fullPage: false });

  // 6. Mobile Experience (iPhone 14 Pro 393x852)
  const mobileContext = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const mobilePage = await mobileContext.newPage();
  console.log('Capturing 06_FlowOps_MobileExperience.png...');
  await mobilePage.goto('http://localhost:5173/login');
  await mobilePage.waitForTimeout(1000);
  await mobilePage.screenshot({ path: path.join(OUTPUT_DIR, '06_FlowOps_MobileExperience.png'), fullPage: false });

  await browser.close();
  console.log('All 6 high-res media files captured successfully into Flowops/linkedin_media/!');
}

capture().catch(err => {
  console.error('Error capturing media:', err);
  process.exit(1);
});
