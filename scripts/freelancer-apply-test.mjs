import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import handler, { validateFreelancerPayload } from '../api/freelancer-apply.mjs';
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

const VALID_PAYLOAD = {
  fullName: 'Aarav Mehta',
  email: 'aarav@example.com',
  specialization: 'Full-Stack Engineering',
  experience: '5 years building React, TypeScript, and Node.js production platforms.',
  portfolioUrl: 'https://github.com/aarav-mehta',
  availability: 'Part-time (15–25 hrs/week)',
  motivation: 'I admire DuoKarma engineering discipline and clean product architecture.',
};

test('validateFreelancerPayload rejects missing fields and unsafe URLs', () => {
  assert.ok(validateFreelancerPayload({}).error);
  assert.ok(validateFreelancerPayload({ ...VALID_PAYLOAD, email: 'bad-email' }).error);
  assert.ok(validateFreelancerPayload({ ...VALID_PAYLOAD, portfolioUrl: 'javascript:alert(1)' }).error);
  const valid = validateFreelancerPayload(VALID_PAYLOAD);
  assert.equal(valid.error, undefined);
  assert.equal(valid.data.email, 'aarav@example.com');
});

test('GET /api/freelancer-apply requires admin bearer authentication', async () => {
  resetRateLimitsForTest();
  process.env.FREELANCER_ADMIN_SECRET = 'test-secret-123';

  const unauthRes = createMockRes();
  await handler({ method: 'GET', headers: {} }, unauthRes);
  assert.equal(unauthRes._status, 401);

  const wrongRes = createMockRes();
  await handler({ method: 'GET', headers: { authorization: 'Bearer wrong' } }, wrongRes);
  assert.equal(wrongRes._status, 401);
});

test('POST /api/freelancer-apply stores locally in dev and admin GET retrieves it, then cleans up', async () => {
  resetRateLimitsForTest();
  process.env.FREELANCER_ADMIN_SECRET = 'test-secret-123';
  const prevNodeEnv = process.env.NODE_ENV;
  const prevVercel = process.env.VERCEL;
  process.env.NODE_ENV = 'test';
  delete process.env.VERCEL;

  const postRes = createMockRes();
  await handler({ method: 'POST', headers: { origin: 'http://localhost:5173' }, body: VALID_PAYLOAD }, postRes);
  assert.equal(postRes._status, 201);
  assert.equal(postRes._body.success, true);
  assert.ok(postRes._body.applicationId);

  const getRes = createMockRes();
  await handler(
    { method: 'GET', headers: { authorization: 'Bearer test-secret-123' } },
    getRes
  );
  assert.equal(getRes._status, 200);
  assert.ok(Array.isArray(getRes._body.applications));
  assert.ok(getRes._body.applications.some((a) => a.id === postRes._body.applicationId));

  // Cleanup test artifact
  await fs.rm(path.join(process.cwd(), '.data'), { recursive: true, force: true });
  process.env.NODE_ENV = prevNodeEnv;
  if (prevVercel !== undefined) process.env.VERCEL = prevVercel;
});

test('POST /api/freelancer-apply fails closed with 503 in production when no store is configured', async () => {
  resetRateLimitsForTest();
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  const res = createMockRes();
  await handler({ method: 'POST', headers: { origin: 'https://duokarma.com' }, body: VALID_PAYLOAD }, res);
  assert.equal(res._status, 503);

  process.env.NODE_ENV = prevNodeEnv;
});
