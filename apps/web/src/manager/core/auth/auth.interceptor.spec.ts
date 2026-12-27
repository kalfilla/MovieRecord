import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { shouldAttachBearerToken } from './auth.interceptor';

describe('auth.interceptor token boundary', () => {
  it('attaches Bearer token to authenticated same-origin /api/v1/ domain routes', () => {
    assert.equal(shouldAttachBearerToken('/api/v1/manager/me'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/users?page=0&size=20'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/storage/roots'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/storage/agents/pairing-tokens'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/jobs'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/circuit-breakers'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/catalog/libraries'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/catalog/collections'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/viewer/profiles'), true);
    assert.equal(shouldAttachBearerToken('/api/v1/viewer/items/123/stream'), true);
  });

  it('does not attach Bearer token to public config or agent endpoints', () => {
    assert.equal(shouldAttachBearerToken('/api/v1/manager/config'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/config?refresh=1'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/manager/config/bootstrap'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/agent'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/agent/'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/agent/pair'), false);
    assert.equal(shouldAttachBearerToken('/api/v1/agent/heartbeat'), false);
  });

  it('does not attach Bearer token to loopback agent, external origins, or non-v1 APIs', () => {
    assert.equal(shouldAttachBearerToken('http://127.0.0.1:4820'), false);
    assert.equal(shouldAttachBearerToken('http://127.0.0.1:4820/api/status'), false);
    assert.equal(shouldAttachBearerToken('http://127.0.0.1:4820/api/v1/manager/me'), false);
    assert.equal(shouldAttachBearerToken('https://example.com/api/v1/manager/me'), false);
    assert.equal(shouldAttachBearerToken('https://evil.test/api/v1/manager'), false);
    assert.equal(shouldAttachBearerToken('/api/v10/foo'), false);
  });
});
