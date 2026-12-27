import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { safeReturnUrl } from './manager.models';

describe('safeReturnUrl', () => {
  const originalLocation = globalThis.location;

  function withOrigin(origin: string, fn: () => void): void {
    Object.defineProperty(globalThis, 'location', {
      value: { origin },
      configurable: true,
      writable: true,
    });
    try {
      fn();
    } finally {
      if (originalLocation === undefined) {
        delete (globalThis as { location?: Location }).location;
      } else {
        Object.defineProperty(globalThis, 'location', {
          value: originalLocation,
          configurable: true,
          writable: true,
        });
      }
    }
  }

  it('allows safe same-origin /manager/ paths with query and hash', () => {
    withOrigin('http://localhost:4200', () => {
      assert.equal(safeReturnUrl('/manager/'), '/manager/');
      assert.equal(safeReturnUrl('/manager/storage?root=r1#tree'), '/manager/storage?root=r1#tree');
      assert.equal(
        safeReturnUrl('http://localhost:4200/manager/users?page=1'),
        '/manager/users?page=1',
      );
    });
  });

  it('blocks protocol-relative, backslash, javascript:, and cross-origin URLs', () => {
    withOrigin('http://localhost:4200', () => {
      assert.equal(safeReturnUrl(null), '/manager/');
      assert.equal(safeReturnUrl(''), '/manager/');
      assert.equal(safeReturnUrl('//evil.example.com/manager/'), '/manager/');
      assert.equal(safeReturnUrl('\\evil.example.com/manager/'), '/manager/');
      assert.equal(safeReturnUrl('/manager/..\\secret'), '/manager/');
      assert.equal(safeReturnUrl('javascript:alert(1)'), '/manager/');
      assert.equal(safeReturnUrl('https://evil.example.com/manager/'), '/manager/');
      assert.equal(safeReturnUrl('/outside-manager'), '/manager/');
    });
  });
});
