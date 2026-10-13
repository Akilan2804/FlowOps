# 🧪 FlowOps — Automation Testing Package & QA Handoff Guide

This package contains automated testing scripts for the **FlowOps** SaaS platform. It provides end-to-end (E2E) browser automation and backend REST API regression testing.

---

## 📁 Package Contents

| File | Purpose | Framework / Runtime |
| :--- | :--- | :--- |
| [`flowops-e2e.spec.ts`](file:///c:/Users/Akilan/OneDrive/Desktop/Flowops/testing/flowops-e2e.spec.ts) | Complete browser E2E test suite (Desktop & Mobile) | Playwright (TypeScript) |
| [`playwright.config.ts`](file:///c:/Users/Akilan/OneDrive/Desktop/Flowops/testing/playwright.config.ts) | Browser runners, viewport presets, and reporting config | Playwright Test |
| [`api-automation-test.js`](file:///c:/Users/Akilan/OneDrive/Desktop/Flowops/testing/api-automation-test.js) | Automated backend API regression suite | Node.js (Zero external dependencies) |

---

## 🚀 How to Run the Tests

### Option A: Run UI / E2E Automation (Playwright)

#### 1. Install Playwright (one-time setup)
```bash
npm install -D @playwright/test
npx playwright install
```

#### 2. Run against the Live Vercel Preview
```bash
npx playwright test flowops-e2e.spec.ts --config=playwright.config.ts --env TEST_URL=https://temporary-snappy-cyclone-cbg7eu8.vercel.app
```

#### 3. Run against Local Development Server
Make sure the frontend is running at `http://localhost:5173`:
```bash
npx playwright test flowops-e2e.spec.ts --config=playwright.config.ts
```

#### 4. View the Interactive HTML Test Report
```bash
npx playwright show-report
```

---

### Option B: Run API Regression Tests (No Dependencies)

The API test script uses native Node.js:

```bash
# Against local backend:
node api-automation-test.js http://localhost:8080/api

# Against cloud backend:
node api-automation-test.js https://your-backend-url.com/api
```

---

## 📋 Test Cases Covered in `flowops-e2e.spec.ts`

| Test ID | Test Scenario | Expected Result |
| :--- | :--- | :--- |
| **TC01** | **Sign-In Speed & Benchmark** | Completes sign-in and reaches Dashboard in **< 3.5 seconds** without spinner hang. |
| **TC02** | **Mobile Responsiveness (375x667)** | Tests hamburger navigation, compact header branding, and touch responsiveness. |
| **TC03** | **Kanban Board & Bulk Tasks** | Verifies 4 Kanban columns, checks multi-select boxes, and validates the Bulk Status Change Toolbar. |
| **TC04** | **Timesheet & Export CSV** | Opens `/timesheet`, verifies hours logged, checks the visual bar chart, and tests the Export trigger. |
| **TC05** | **Leave Request Workflow** | Opens `/leave`, triggers the Leave Request modal, and validates input fields. |
| **TC06** | **Analytics Live Charts** | Opens `/analytics` and asserts Recharts SVG containers are rendered and populated. |
| **TC07** | **Dark / Light Theme Toggle** | Toggles theme button in the header and verifies the `html.dark` class updates in DOM. |
| **TC08** | **404 Routing & Recovery** | Enters invalid route, verifies custom 404 page, and tests "Back to Dashboard" button. |

---

## ⚙️ Environment Variables (Optional)

You can pass environment variables to customize test runs:

- `TEST_URL`: The URL to test (defaults to `http://localhost:5173`)
- `TEST_EMAIL`: Test user account email (defaults to `test@flowops.io`)
- `TEST_PASSWORD`: Test user password (defaults to `Password123!`)
- `API_URL`: Backend API base URL (defaults to `http://localhost:8080/api`)
- `AUTH_TOKEN`: Optional Supabase JWT token for authenticated API requests
