/**
 * Campus Bridge AI — Authentication Test Suite
 * =============================================
 * Tests the complete auth flow against the running backend (port 5000).
 * 
 * Usage:
 *   node backend/scripts/testAuth.mjs
 * 
 * Prerequisites:
 *   - Backend running on port 5000: cd backend && node server.js
 *   - MongoDB Atlas connected (IP whitelisted)
 */

const BASE = 'http://localhost:5000';
let passed = 0;
let failed = 0;

async function test(label, fn) {
  process.stdout.write(`\n[${ passed + failed + 1 }] ${label}\n`);
  try {
    await fn();
    passed++;
    console.log(`   ✔ PASS`);
  } catch (err) {
    failed++;
    console.log(`   ✗ FAIL — ${err.message}`);
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg);
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

async function get(path, token) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { headers });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

console.log('════════════════════════════════════════════════════════════');
console.log('   Campus Bridge AI — Authentication Test Suite');
console.log('════════════════════════════════════════════════════════════');

// T0: Health check
await test('Health check', async () => {
  const { status, body } = await get('/api/health');
  assert(status === 200, `Expected 200, got ${status}`);
  assert(body.status === 'success', `Health not success: ${body.status}`);
  console.log(`         HTTP ${status} | ${body.message}`);
});

// T1: DB connectivity (quick check via a login attempt)
let adminToken = null;
await test('Admin login by USN (4CB24AI053)', async () => {
  const { status, body } = await post('/api/auth/login', {
    identifier: '4CB24AI053',
    password: 'Maithily@053',
  });
  if (status === 503) {
    throw new Error(`Database unavailable (503): ${body.message}`);
  }
  if (status === 401) {
    // Try alternate common passwords
    const alt = await post('/api/auth/login', {
      identifier: '4CB24AI053',
      password: 'test1234',
    });
    if (alt.status === 200) {
      adminToken = alt.body.token;
      console.log(`         HTTP ${alt.status} | role: ${alt.body.data?.student?.role} (alt password)`);
      return;
    }
    throw new Error(`Invalid credentials (401). Try the password used during account creation.`);
  }
  assert(status === 200, `Expected 200, got ${status}: ${body.message}`);
  adminToken = body.token;
  const role = body.data?.student?.role;
  console.log(`         HTTP ${status} | role: ${role}`);
  assert(role === 'admin', `Expected admin role, got: ${role}`);
});

// T2: Admin login by email
await test('Admin login by email (maithilypai777@gmail.com)', async () => {
  const { status, body } = await post('/api/auth/login', {
    identifier: 'maithilypai777@gmail.com',
    password: 'Maithily@053',
  });
  if (status === 503) {
    throw new Error(`Database unavailable (503): ${body.message}`);
  }
  if (status === 401) {
    // try alternate
    const alt = await post('/api/auth/login', {
      identifier: 'maithilypai777@gmail.com',
      password: 'test1234',
    });
    if (alt.status === 200) {
      console.log(`         HTTP ${alt.status} | role: ${alt.body.data?.student?.role} (alt password)`);
      return;
    }
    throw new Error(`Invalid credentials (401)`);
  }
  assert(status === 200, `Expected 200, got ${status}: ${body.message}`);
  console.log(`         HTTP ${status} | role: ${body.data?.student?.role}`);
});

// T3: Wrong password
await test('Incorrect password returns 401', async () => {
  const { status, body } = await post('/api/auth/login', {
    identifier: '4CB24AI053',
    password: 'definitely-wrong-password-xyz',
  });
  if (status === 503) {
    throw new Error(`Database unavailable (503): ${body.message}`);
  }
  assert(status === 401, `Expected 401, got ${status}`);
  assert(!body.message.includes('internal'), `Should not say internal error: ${body.message}`);
  console.log(`         HTTP ${status} | msg: "${body.message}"`);
});

// T4: Missing fields
await test('Missing fields returns 400', async () => {
  const { status, body } = await post('/api/auth/login', { identifier: '' });
  assert(status === 400 || status === 503, `Expected 400 or 503, got ${status}`);
  console.log(`         HTTP ${status} | msg: "${body.message}"`);
});

// T5: /api/auth/me with token
await test('GET /api/auth/me with valid token', async () => {
  if (!adminToken) throw new Error('Skipped — no token from login test');
  const { status, body } = await get('/api/auth/me', adminToken);
  assert(status === 200, `Expected 200, got ${status}: ${body.message}`);
  const s = body.data?.student;
  assert(s, 'No student in response');
  assert(s.role === 'admin', `Expected admin, got: ${s.role}`);
  console.log(`         HTTP ${status} | ${s.fullName} (${s.USN}) | role: ${s.role}`);
});

// T6: /api/auth/me without token
await test('GET /api/auth/me without token returns 401', async () => {
  const { status, body } = await get('/api/auth/me');
  assert(status === 401, `Expected 401, got ${status}`);
  console.log(`         HTTP ${status} | msg: "${body.message}"`);
});

// T7: /api/auth/me with invalid token
await test('GET /api/auth/me with invalid token returns 401', async () => {
  const { status, body } = await get('/api/auth/me', 'invalid.token.here');
  assert(status === 401, `Expected 401, got ${status}`);
  console.log(`         HTTP ${status} | msg: "${body.message}"`);
});

// Summary
console.log('\n════════════════════════════════════════════════════════════');
console.log(`   Results: ${passed} passed, ${failed} failed out of ${passed + failed}`);
console.log('════════════════════════════════════════════════════════════\n');

if (failed > 0) process.exit(1);
