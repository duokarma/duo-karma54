import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import applyHandler, { validateFreelancerApplication, validatePdfFile } from '../api/freelancer-apply.mjs';
import adminHandler from '../api/freelancer-admin.mjs';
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

const VALID_PDF_B64 = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n').toString('base64');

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

test('validatePdfFile enforces .pdf extension, MIME type, 5MB limit, and %PDF- signature', () => {
  assert.ok(validatePdfFile({ filename: 'cv.exe', contentType: 'application/pdf', base64Data: VALID_PDF_B64 }).error);
  assert.ok(validatePdfFile({ filename: 'cv.pdf', contentType: 'text/html', base64Data: VALID_PDF_B64 }).error);
  assert.ok(
    validatePdfFile({
      filename: 'cv.pdf',
      contentType: 'application/pdf',
      base64Data: Buffer.from('<script>alert(1)</script>').toString('base64'),
    }).error
  );
  const ok = validatePdfFile(VALID_APP.cv);
  assert.equal(ok.error, undefined);
  assert.equal(ok.value.filename, 'aarav-cv.pdf');
});

test('validateFreelancerApplication enforces required fields, consent, and safe URLs', () => {
  assert.ok(validateFreelancerApplication({ ...VALID_APP, consentAccepted: false }).error);
  assert.ok(validateFreelancerApplication({ ...VALID_APP, interests: [] }).error);
  assert.ok(validateFreelancerApplication({ ...VALID_APP, otherSpecialization: '' }).error);
  assert.ok(validateFreelancerApplication({ ...VALID_APP, portfolioUrl: 'javascript:alert(1)' }).error);

  const valid = validateFreelancerApplication(VALID_APP);
  assert.equal(valid.error, undefined);
  assert.equal(valid.data.status, 'New');
  assert.ok(valid.data.cvKey);
});

test('Admin endpoint rejects unauthenticated requests with 401', async () => {
  resetRateLimitsForTest();
  process.env.FREELANCER_ADMIN_SECRET = 'admin-secret-xyz';

  const res = createMockRes();
  await adminHandler({ method: 'GET', headers: {} }, res);
  assert.equal(res._status, 401);
});

test('End-to-end submit -> deduplicate -> admin list -> update status/notes -> download CV', async () => {
  resetRateLimitsForTest();
  process.env.FREELANCER_ADMIN_SECRET = 'admin-secret-xyz';
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';

  const idempotencyKey = 'idem-key-1';
  const postRes = createMockRes();
  await applyHandler(
    { method: 'POST', headers: { origin: 'http://localhost:5173' }, body: { ...VALID_APP, idempotencyKey } },
    postRes
  );
  assert.equal(postRes._status, 201);
  assert.equal(postRes._body.success, true);
  const appId = postRes._body.applicationId;
  assert.ok(appId);

  // Rapid duplicate click returns deduplicated 200 with same ID
  const dupRes = createMockRes();
  await applyHandler(
    { method: 'POST', headers: { origin: 'http://localhost:5173' }, body: { ...VALID_APP, idempotencyKey } },
    dupRes
  );
  assert.equal(dupRes._status, 200);
  assert.equal(dupRes._body.applicationId, appId);
  assert.equal(dupRes._body.deduplicated, true);

  // Admin list filtered by specialization
  const listRes = createMockRes();
  await adminHandler(
    {
      method: 'GET',
      headers: { authorization: 'Bearer admin-secret-xyz' },
      query: { specialization: 'Full-Stack Development' },
    },
    listRes
  );
  assert.equal(listRes._status, 200);
  assert.ok(listRes._body.applications.some((a) => a.id === appId));

  // Admin update status & internal notes
  const patchRes = createMockRes();
  await adminHandler(
    {
      method: 'PATCH',
      headers: { authorization: 'Bearer admin-secret-xyz' },
      body: { id: appId, status: 'Shortlisted', internalNotes: 'Strong systems background' },
    },
    patchRes
  );
  assert.equal(patchRes._status, 200);
  assert.equal(patchRes._body.application.status, 'Shortlisted');
  assert.equal(patchRes._body.application.internalNotes, 'Strong systems background');

  // Admin download private CV
  const dlRes = createMockRes();
  await adminHandler(
    {
      method: 'GET',
      headers: { authorization: 'Bearer admin-secret-xyz' },
      query: { action: 'download-cv', id: appId },
    },
    dlRes
  );
  assert.equal(dlRes._status, 200);
  assert.equal(dlRes._headers['content-type'], 'application/pdf');
  assert.ok(Buffer.isBuffer(dlRes._body));
  assert.equal(dlRes._body.subarray(0, 5).toString('ascii'), '%PDF-');

  await fs.rm(path.join(process.cwd(), '.data'), { recursive: true, force: true });
  process.env.NODE_ENV = prevNodeEnv;
});
