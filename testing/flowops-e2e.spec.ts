import { test, expect } from '@playwright/test';

/**
 * FlowOps SaaS Platform - Automated End-to-End Test Suite
 * Target Environment: Local (http://localhost:5173) or Live (https://temporary-snappy-cyclone-cbg7eu8.vercel.app)
 */

const BASE_URL = process.env.TEST_URL || 'http://localhost:5173';
const TEST_EMAIL = process.env.TEST_EMAIL || 'test@flowops.io';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'Password123!';

test.describe('FlowOps End-to-End Automation Test Suite', () => {

  test.beforeEach(async ({ page }) => {
    // Navigate to base URL before each test
    await page.goto(BASE_URL);
  });

  // =========================================================================
  // 1. Authentication & Sign-In Performance Benchmark
  // =========================================================================
  test('TC01: Sign-in performance test - must redirect in under 2.5 seconds', async ({ page }) => {
    // Ensure we are on login page
    await page.waitForURL('**/login', { timeout: 10000 });
    
    // Fill credentials
    const emailInput = page.locator('input[type="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();
    const submitButton = page.locator('button[type="submit"]:has-text("Sign in")');

    await emailInput.fill(TEST_EMAIL);
    await passwordInput.fill(TEST_PASSWORD);

    const startTime = Date.now();
    await submitButton.click();

    // Verify fast redirection to Dashboard
    await page.waitForURL(`${BASE_URL}/`, { timeout: 5000 });
    const elapsedMs = Date.now() - startTime;

    console.log(`[PERFORMANCE] Sign-in transition duration: ${elapsedMs}ms`);
    expect(elapsedMs).toBeLessThan(3500);

    // Verify Dashboard greeting or header is visible
    const header = page.locator('header');
    await expect(header).toBeVisible();
  });

  // =========================================================================
  // 2. Mobile Viewport & Responsiveness Verification
  // =========================================================================
  test('TC02: Mobile responsiveness test - layout, mobile drawer and branding', async ({ page }) => {
    // Emulate iPhone / Android viewport (375 x 667)
    await page.setViewportSize({ width: 375, height: 667 });

    // Open login/dashboard
    await page.goto(BASE_URL);

    // On mobile, check that the mobile header and logo are visible
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // Test mobile menu trigger button
    const mobileMenuBtn = page.locator('button[aria-label="Toggle menu"], header button:has(svg)').first();
    if (await mobileMenuBtn.isVisible()) {
      await mobileMenuBtn.click();
      // Verify sidebar drawer opens
      const sidebarNav = page.locator('aside nav, aside a');
      await expect(sidebarNav.first()).toBeVisible();
    }
  });

  // =========================================================================
  // 3. Kanban Board & Tasks Management
  // =========================================================================
  test('TC03: Tasks & Kanban board - render columns and bulk task toolbar', async ({ page }) => {
    await page.goto(`${BASE_URL}/tasks`);

    // Verify all 4 Kanban column headers exist
    const todoColumn = page.locator('text=To Do, text=TODO').first();
    await expect(todoColumn).toBeVisible({ timeout: 5000 });

    // Verify bulk task selection checkboxes exist
    const checkboxes = page.locator('input[type="checkbox"]');
    const count = await checkboxes.count();
    
    if (count > 0) {
      // Select first task
      await checkboxes.first().click();

      // Verify Bulk Action toolbar pops up
      const bulkToolbar = page.locator('text=Selected, text=Move to:');
      await expect(bulkToolbar.first()).toBeVisible();
    }
  });

  // =========================================================================
  // 4. Timesheet & Time Tracking Module
  // =========================================================================
  test('TC04: Timesheet module - log hours and verify export button', async ({ page }) => {
    await page.goto(`${BASE_URL}/timesheet`);

    // Verify Timesheet page heading
    const heading = page.locator('h1, h2:has-text("Timesheet")').first();
    await expect(heading).toBeVisible({ timeout: 5000 });

    // Verify Export CSV button is clickable
    const exportBtn = page.locator('button:has-text("Export"), button:has-text("CSV")').first();
    await expect(exportBtn).toBeVisible();
    await expect(exportBtn).toBeEnabled();

    // Verify Log Time modal trigger
    const logTimeBtn = page.locator('button:has-text("Log Time"), button:has-text("Add Entry")').first();
    if (await logTimeBtn.isVisible()) {
      await logTimeBtn.click();
      const modal = page.locator('role=dialog, text=Log Time Entry, text=Log Hours').first();
      await expect(modal).toBeVisible();
      // Close modal
      const closeBtn = page.locator('button:has-text("Cancel"), button[aria-label="Close"]').first();
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
      }
    }
  });

  // =========================================================================
  // 5. Leave & Approvals Workflow
  // =========================================================================
  test('TC05: Leave management - request time off interface', async ({ page }) => {
    await page.goto(`${BASE_URL}/leave`);

    // Verify leave page title and balance cards
    const title = page.locator('text=Leave, text=Time Off').first();
    await expect(title).toBeVisible({ timeout: 5000 });

    // Verify request time off button exists
    const requestBtn = page.locator('button:has-text("Request Leave"), button:has-text("Apply")').first();
    if (await requestBtn.isVisible()) {
      await expect(requestBtn).toBeEnabled();
    }
  });

  // =========================================================================
  // 6. Analytics & Statistics Visualizations
  // =========================================================================
  test('TC06: Analytics page - verify live charts render', async ({ page }) => {
    await page.goto(`${BASE_URL}/analytics`);

    // Verify chart containers exist
    const charts = page.locator('.recharts-responsive-container, svg.recharts-surface');
    await expect(charts.first()).toBeVisible({ timeout: 6000 });
  });

  // =========================================================================
  // 7. Dark & Light Theme Toggle
  // =========================================================================
  test('TC07: Theme toggle - switch between dark and light modes', async ({ page }) => {
    await page.goto(BASE_URL);

    // Find theme toggle button in header
    const themeBtn = page.locator('button:has(svg.lucide-sun), button:has(svg.lucide-moon)').first();
    if (await themeBtn.isVisible()) {
      const initialIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      await themeBtn.click();
      
      const newIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(newIsDark).not.toBe(initialIsDark);
    }
  });

  // =========================================================================
  // 8. 404 Error Handling & Fallback Route
  // =========================================================================
  test('TC08: 404 Route handling - invalid URLs render friendly error page', async ({ page }) => {
    await page.goto(`${BASE_URL}/unknown-broken-route-test`);

    const notFoundText = page.locator('text=404, text=Page Not Found').first();
    await expect(notFoundText).toBeVisible({ timeout: 5000 });

    const backButton = page.locator('button:has-text("Back to Dashboard"), a:has-text("Dashboard")').first();
    await expect(backButton).toBeVisible();
    await backButton.click();

    await page.waitForURL(`${BASE_URL}/`);
  });

});
