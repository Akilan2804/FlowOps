#!/usr/bin/env node

/**
 * FlowOps API Automation Test Suite
 * Zero-dependency automated test runner using Node.js built-in fetch.
 * 
 * Usage:
 *   node api-automation-test.js [API_BASE_URL] [SUPABASE_JWT_TOKEN]
 * 
 * Example:
 *   node api-automation-test.js http://localhost:8080/api
 */

const API_BASE = process.env.API_URL || process.argv[2] || 'http://localhost:8080/api';
const AUTH_TOKEN = process.env.AUTH_TOKEN || process.argv[3] || '';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

const results = [];

async function runTest(name, endpoint, options = {}, expectedStatuses = [200, 201]) {
  const url = `${API_BASE}${endpoint}`;
  const start = Date.now();
  
  const headers = {
    'Content-Type': 'application/json',
    ...(AUTH_TOKEN ? { 'Authorization': `Bearer ${AUTH_TOKEN}` } : {}),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers
    });
    const elapsed = Date.now() - start;
    const isSuccess = expectedStatuses.includes(res.status);
    
    let body;
    try {
      body = await res.json();
    } catch {
      body = null;
    }

    const testResult = {
      name,
      endpoint,
      method: options.method || 'GET',
      status: res.status,
      elapsed,
      passed: isSuccess,
      data: body
    };

    results.push(testResult);

    if (isSuccess) {
      console.log(` ${colors.green}✔ PASS${colors.reset} [${testResult.method}] ${endpoint} - ${res.status} (${elapsed}ms)`);
    } else {
      console.log(` ${colors.red}✖ FAIL${colors.reset} [${testResult.method}] ${endpoint} - Expected ${expectedStatuses.join('/')}, Got ${res.status} (${elapsed}ms)`);
    }

    return testResult;
  } catch (err) {
    const elapsed = Date.now() - start;
    const testResult = {
      name,
      endpoint,
      method: options.method || 'GET',
      status: 'CONN_ERR',
      elapsed,
      passed: false,
      error: err.message
    };
    results.push(testResult);
    console.log(` ${colors.red}✖ FAIL${colors.reset} [${testResult.method}] ${endpoint} - Connection Error: ${err.message}`);
    return testResult;
  }
}

async function runAllTests() {
  console.log(`\n${colors.bold}${colors.cyan}====================================================${colors.reset}`);
  console.log(`${colors.bold}   FlowOps Automated API Test Suite Runner${colors.reset}`);
  console.log(`${colors.cyan}====================================================${colors.reset}`);
  console.log(`Target Base URL: ${colors.yellow}${API_BASE}${colors.reset}\n`);

  console.log(`${colors.bold}Executing Test Scenarios:${colors.reset}`);

  // 1. Sync User / Auth check
  await runTest(
    'Auth Sync User (Creates/Returns User)',
    '/auth/sync',
    {
      method: 'POST',
      body: JSON.stringify({
        id: '00000000-0000-0000-0000-000000000001',
        email: 'qa.automation@flowops.io',
        fullName: 'QA Automation Bot',
        role: 'ADMIN'
      })
    },
    [200, 201]
  );

  // 2. Fetch Projects
  await runTest('List Projects', '/projects', { method: 'GET' }, [200, 401]);

  // 3. Fetch Tasks
  await runTest('List Tasks', '/tasks', { method: 'GET' }, [200, 401]);

  // 4. Fetch Departments
  await runTest('List Departments', '/departments', { method: 'GET' }, [200, 401]);

  // 5. Fetch Dashboard Analytics
  await runTest('Get Dashboard Analytics', '/analytics/dashboard', { method: 'GET' }, [200, 401]);

  // 6. Fetch Activity Logs
  await runTest('Get Activity Logs', '/activity', { method: 'GET' }, [200, 401]);

  // Print Summary Table
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = total - passed;
  const avgLatency = Math.round(results.reduce((acc, r) => acc + r.elapsed, 0) / (total || 1));

  console.log(`\n${colors.cyan}----------------------------------------------------${colors.reset}`);
  console.log(`${colors.bold}Execution Summary:${colors.reset}`);
  console.log(`Total Tests Run:  ${total}`);
  console.log(`Passed:           ${colors.green}${passed}${colors.reset}`);
  console.log(`Failed:           ${failed > 0 ? colors.red : colors.green}${failed}${colors.reset}`);
  console.log(`Avg Latency:      ${avgLatency} ms`);
  console.log(`${colors.cyan}----------------------------------------------------${colors.reset}\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests();
