import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import applyHandler, { validateFreelancerApplication, validatePdfFile } from '../api/freelancer-apply.mjs';
import adminHandler from '../api/freelancer-admin.mjs';
import cronHandler from '../api/freelancer-cron.mjs';
import {
  acquireWhatsAppLock,
  getApplicationById,
  saveNewApplication,
} from '../api/_freelancer-store.mjs';
import {
  buildWhatsAppTemplatePayload,
  classifyMetaFailure,
  deliverFreelancerWhatsApp,
} from '../api/_whatsapp.mjs';
import { resetRateLimitsForTest } from '../api/_security.mjs';

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = null;
  const res = {
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    status(code) {
      statusCode = code;
      return res;
    },
    json(payload) {
      body = payload;
      return res;
    },
    send(payload) {
      body = payload;
      return res;
    },
    end() {
      return res;
    },
    get _status() {
      return statusCode;
    },
    get _body() {
      return body;
    },
    get _headers() {
      return headers;
    },
  };
  return res;
}

const VALID_PDF_BUF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n');
const VALID_PDF_B64 = VALID_PDF_BUF.toString('base64');

const VALID_APP = {
  firstName: 'Aarav',
  lastName: 'Mehta',
  email: 'aarav@example.com',
  phone: '+91 98765 43210',
  location: 'Bengaluru, India',
  linkedinUrl: 'https://linkedin.com/in/aarav',
  interests: ['Full-Stack Development', 'Other'],
  otherSpecialization: 'Edge Systems',
  experienceLevel: '3–5 years',
  primarySkills: 'TypeScript, React, Node.js, PostgreSQL',
  introduction: 'Shipped multi-tenant SaaS platforms and real-time analytics dashboards.',
  portfolioUrl: 'https://aarav.dev',
  githubUrl: 'https://github.com/aarav',
  preferredEngagement: 'Project-based',
  consentAccepted: true,
  cv: {
    filename: 'aarav-cv.pdf',
    contentType: 'application/pdf',
    base64Data: VALID_PDF_B64,
  },
};

async function cleanupLocalData() {
  await fs.rm(path.join(process.cwd(), '.data'), { recursive: true, force: true });
}

test('1. validatePdfFile & validateFreelancerApplication enforce strict schema and %PDF- signature', () => {
  assert.ok(validatePdfFile({ filename: 'cv.exe', contentType: 'application/pdf', base64Data: VALID_PDF_B64 }).error);
  assert.ok(validatePdfFile({ filename: 'cv.pdf', contentType: 'text/html', base64Data: VALID_PDF_B64 }).error);
  assert.ok(
    validatePdfFile({
      filename: 'cv.pdf',
      contentType: 'application/pdf',
      base64Data: Buffer.from('<script>alert(1)</script>').toString('base64'),
    }).error
  );
  assert.ok(validateFreelancerApplication({ ...VALID_APP, consentAccepted: false }).error);
  assert.ok(validateFreelancerApplication({ ...VALID_APP, portfolioUrl: 'javascript:alert(1)' }).error);

  const ok = validateFreelancerApplication(VALID_APP);
  assert.equal(ok.error, undefined);
  assert.equal(ok.data.status, 'New');
});

test('2. Approved Meta template payloads: with PDF document header vs text-only without CV', () => {
  process.env.WHATSAPP_TEMPLATE_WITH_CV = 'dk_freelancer_cv';
  process.env.WHATSAPP_TEMPLATE_NO_CV = 'dk_freelancer_text';
  process.env.WHATSAPP_TEMPLATE_LANG = 'en_US';

  const withCvPayload = buildWhatsAppTemplatePayload({
    application: { ...VALID_APP, id: 'app-1', cvFilename: 'aarav.pdf' },
    adminNumber: '919313846266',
    mediaId: 'media-123',
  });
  assert.equal(withCvPayload.type, 'template');
  assert.equal(withCvPayload.template.name, 'dk_freelancer_cv');
  assert.equal(withCvPayload.template.language.code, 'en_US');
  assert.equal(withCvPayload.template.components[0].type, 'header');
  assert.equal(withCvPayload.template.components[0].parameters[0].document.id, 'media-123');
  assert.equal(withCvPayload.template.components[1].type, 'body');
  assert.equal(withCvPayload.template.components[1].parameters.length, 7);

  const noCvPayload = buildWhatsAppTemplatePayload({
    application: { ...VALID_APP, id: 'app-2', cvFilename: null },
    adminNumber: '919313846266',
    mediaId: null,
  });
  assert.equal(noCvPayload.type, 'template');
  assert.equal(noCvPayload.template.name, 'dk_freelancer_text');
  assert.equal(noCvPayload.template.components.length, 1);
  assert.equal(noCvPayload.template.components[0].type, 'body');

  delete process.env.WHATSAPP_TEMPLATE_WITH_CV;
  delete process.env.WHATSAPP_TEMPLATE_NO_CV;
  delete process.env.WHATSAPP_TEMPLATE_LANG;
});

test('3. Concurrent duplicate notification attempts send exactly once', async () => {
  await cleanupLocalData();
  resetRateLimitsForTest();
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  process.env.WHATSAPP_ACCESS_TOKEN = 'wa-token';
  process.env.WHATSAPP_PHONE_NUMBER_ID = '111222';
  process.env.WHATSAPP_ADMIN_NUMBER = '919313846266';

  const validated = validateFreelancerApplication(VALID_APP);
  await saveNewApplication(validated.data, validated.cvBuffer);

  let msgCalls = 0;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).endsWith('/media')) {
      return new Response(JSON.stringify({ id: 'm-1' }), { status: 200 });
    }
    msgCalls++;
    await new Promise((r) => setTimeout(r, 30));
    return new Response(JSON.stringify({ messages: [{ id: 'wamid.once' }] }), { status: 200 });
  };

  try {
    const [r1, r2] = await Promise.all([
      deliverFreelancerWhatsApp(validated.data.id),
      deliverFreelancerWhatsApp(validated.data.id),
    ]);
    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, ['sent', 'skipped_locked_or_sent']);
    assert.equal(msgCalls, 1);

    const saved = await getApplicationById(validated.data.id);
    assert.equal(saved.whatsappStatus, 'sent');
    assert.equal(saved.whatsappMessageId, 'wamid.once');
    assert.equal(saved.whatsappAttempts, 1);
  } finally {
    globalThis.fetch = origFetch;
    await cleanupLocalData();
    process.env.NODE_ENV = prevNodeEnv;
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_ADMIN_NUMBER;
  }
});

test('4. Lock expiry and function interruption recovery allow subsequent delivery', async () => {
  await cleanupLocalData();
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  process.env.WHATSAPP_ACCESS_TOKEN = 'wa-token';
  process.env.WHATSAPP_PHONE_NUMBER_ID = '111222';
  process.env.WHATSAPP_ADMIN_NUMBER = '919313846266';

  const validated = validateFreelancerApplication({ ...VALID_APP, cv: undefined });
  await saveNewApplication(validated.data, null);

  // Acquire a lock that immediately expires (-100ms), simulating a crashed function
  const crashedLock = await acquireWhatsAppLock(validated.data.id, 'dead-worker', -100);
  assert.equal(crashedLock.acquired, true);

  const origFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ messages: [{ id: 'wamid.recovered' }] }), { status: 200 });

  try {
    const recovered = await deliverFreelancerWhatsApp(validated.data.id);
    assert.equal(recovered.status, 'sent');
    assert.equal(recovered.messageId, 'wamid.recovered');
  } finally {
    globalThis.fetch = origFetch;
    await cleanupLocalData();
    process.env.NODE_ENV = prevNodeEnv;
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_ADMIN_NUMBER;
  }
});

test('5. Permanent Meta errors (401 / rejected template 132001) mark permanent_failed without auto-retry', async () => {
  assert.equal(classifyMetaFailure(401, { error: { code: 190, message: 'Bad token' } }).isPermanent, true);
  assert.equal(classifyMetaFailure(400, { error: { code: 132001, message: 'Template missing' } }).isPermanent, true);
  assert.equal(classifyMetaFailure(503, { error: { message: 'Overloaded' } }).isPermanent, false);

  await cleanupLocalData();
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  process.env.WHATSAPP_ACCESS_TOKEN = 'wa-token';
  process.env.WHATSAPP_PHONE_NUMBER_ID = '111222';
  process.env.WHATSAPP_ADMIN_NUMBER = '919313846266';

  const validated = validateFreelancerApplication({ ...VALID_APP, cv: undefined });
  await saveNewApplication(validated.data, null);

  const origFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { code: 132001, message: 'Template does not exist' } }), {
      status: 400,
    });

  try {
    const res = await deliverFreelancerWhatsApp(validated.data.id);
    assert.equal(res.status, 'permanent_failed');
    const saved = await getApplicationById(validated.data.id);
    assert.equal(saved.whatsappStatus, 'permanent_failed');
    assert.equal(saved.whatsappNextRetryAt, null);
  } finally {
    globalThis.fetch = origFetch;
    await cleanupLocalData();
    process.env.NODE_ENV = prevNodeEnv;
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_ADMIN_NUMBER;
  }
});

test('6. Cron retry recovers temporary 503 failure & concurrent manual retry is safely serialized', async () => {
  await cleanupLocalData();
  resetRateLimitsForTest();
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  process.env.CRON_SECRET = 'cron-secret-123';
  process.env.FREELANCER_ADMIN_SECRET = 'admin-secret-xyz';
  process.env.WHATSAPP_ACCESS_TOKEN = 'wa-token';
  process.env.WHATSAPP_PHONE_NUMBER_ID = '111222';
  process.env.WHATSAPP_ADMIN_NUMBER = '919313846266';

  const origFetch = globalThis.fetch;
  let shouldSucceed = false;
  let messageSends = 0;

  globalThis.fetch = async (url) => {
    if (!shouldSucceed) {
      return new Response(JSON.stringify({ error: { message: 'Temporary 503' } }), { status: 503 });
    }
    if (String(url).endsWith('/media')) {
      return new Response(JSON.stringify({ id: 'm-retry' }), { status: 200 });
    }
    messageSends++;
    await new Promise((r) => setTimeout(r, 25));
    return new Response(JSON.stringify({ messages: [{ id: 'wamid.cron-ok' }] }), { status: 200 });
  };

  try {
    // 1. Initial submit fails WhatsApp with 503, but still saves & returns 201
    const postRes = createMockRes();
    await applyHandler(
      {
        method: 'POST',
        headers: { origin: 'http://localhost:5173' },
        body: { ...VALID_APP, idempotencyKey: 'cron-idem-1' },
      },
      postRes
    );
    assert.equal(postRes._status, 201);
    const appId = postRes._body.applicationId;

    let saved = await getApplicationById(appId);
    assert.equal(saved.whatsappStatus, 'failed');
    assert.equal(saved.whatsappAttempts, 1);
    assert.ok(saved.whatsappNextRetryAt);

    // Make retry due immediately for test
    const storePath = path.join(process.cwd(), '.data', 'freelancer-applications.json');
    const raw = JSON.parse(await fs.readFile(storePath, 'utf8'));
    raw[0].whatsappNextRetryAt = new Date(Date.now() - 1000).toISOString();
    await fs.writeFile(storePath, JSON.stringify(raw, null, 2), 'utf8');

    // 2. Concurrent Cron + Manual Admin retry -> only 1 sends!
    shouldSucceed = true;
    const cronRes = createMockRes();
    const adminRes = createMockRes();

    await Promise.all([
      cronHandler({ method: 'GET', headers: { authorization: 'Bearer cron-secret-123' } }, cronRes),
      adminHandler(
        {
          method: 'POST',
          headers: { authorization: 'Bearer admin-secret-xyz' },
          body: { action: 'retry-whatsapp', id: appId },
        },
        adminRes
      ),
    ]);

    assert.equal(cronRes._status, 200);
    assert.equal(messageSends, 1);
    assert.ok(adminRes._status === 200 || adminRes._status === 409);

    // Subsequent manual retry must return 409 Conflict (already sent)
    const secondAdminRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        headers: { authorization: 'Bearer admin-secret-xyz' },
        body: { action: 'retry-whatsapp', id: appId },
      },
      secondAdminRes
    );
    assert.equal(secondAdminRes._status, 409);
  } finally {
    globalThis.fetch = origFetch;
    await cleanupLocalData();
    process.env.NODE_ENV = prevNodeEnv;
    delete process.env.CRON_SECRET;
    delete process.env.FREELANCER_ADMIN_SECRET;
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_ADMIN_NUMBER;
  }
});

test('7. Cron endpoint rejects unauthorized requests with 401', async () => {
  resetRateLimitsForTest();
  process.env.CRON_SECRET = 'cron-secret-123';
  const res = createMockRes();
  await cronHandler({ method: 'GET', headers: {} }, res);
  assert.equal(res._status, 401);
  delete process.env.CRON_SECRET;
});
