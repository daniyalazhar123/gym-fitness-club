import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';

const nextConfigPath = path.join(process.cwd(), 'next.config.ts');

test('next.config.ts allows microphone=(self) for Voice Agent while restricting camera and geolocation', () => {
  const src = fs.readFileSync(nextConfigPath, 'utf-8');
  assert.match(
    src,
    /Permissions-Policy[\s\S]*?microphone=\(self\)/,
    'next.config.ts Permissions-Policy must set microphone=(self)',
  );
  assert.doesNotMatch(
    src,
    /microphone=\(\)/,
    'next.config.ts must not block microphone with microphone=()',
  );
  assert.match(src, /camera=\(\)/, 'camera=() should remain restricted');
  assert.match(src, /geolocation=\(\)/, 'geolocation=() should remain restricted');
});
