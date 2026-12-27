import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectBrowserAgentOs } from './agent-os';

test('detectBrowserAgentOs detects Windows, macOS, and Linux desktop browsers', () => {
  assert.equal(
    detectBrowserAgentOs('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'),
    'windows',
  );
  assert.equal(
    detectBrowserAgentOs('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)'),
    'macos',
  );
  assert.equal(
    detectBrowserAgentOs('Linux x86_64', 'Mozilla/5.0 (X11; Linux x86_64)'),
    'linux-deb',
  );
});

test('detectBrowserAgentOs falls back to portable-jar on unknown or mobile platforms', () => {
  assert.equal(detectBrowserAgentOs('', ''), 'portable-jar');
  assert.equal(
    detectBrowserAgentOs('Linux armv8l', 'Mozilla/5.0 (Linux; Android 14)'),
    'portable-jar',
  );
});
