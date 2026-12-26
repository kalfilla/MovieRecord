import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { shouldAttachBearerToken } from './auth.interceptor';

describe('auth.interceptor token boundary', () => {
  it('attaches Bearer token strictly to /api/v1/manager API routes', () => {
    assert.equal(shouldAttachBearerToken('/api/v1/manager'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/me'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/users?page=0&size=20'), true);
  });

  it('does not attach Bearer token to /api/v1/manager/config', () => {
    assert.equal(shouldAttachBearerToken('/api/v1/manager/config'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/config?refresh=1'), false);
  });

  it('does not attach Bearer token to loopback agent or external origins', () => {
    assert.equal(shouldAttachBearerToken('http://127.0.0.1:4820'), false);
    assert.equal(shouldAttachBearerToken('http://127.0.0.1:4820/api/v1/manager/me'), false);
    assert.equal(shouldAttachBearerToken('https://example.com/api/v1/manager/me'), false);
    assert.equal(shouldAttachBearerToken('https://evil.test/api/v1/manager'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/manager2'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/other'), false);
  });
});
