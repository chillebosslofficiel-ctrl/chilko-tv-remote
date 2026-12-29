const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('profile generator emits a WebClip payload with fresh UUIDs', () => {
  let firstUuids;
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chilko-profile-'));
  const generatedPath = path.join(tempDir, 'test.mobileconfig');
  try {
    for (let index = 0; index < 2; index += 1) {
      const result = spawnSync(process.execPath, [path.join(__dirname, '..', 'generate-remote-profile.js')], {
        env: {
          ...process.env,
          CHILKO_REMOTE_URL: 'https://example.github.io/chilko-tv-remote/',
          CHILKO_PROFILE_OUTPUT: generatedPath
        },
        encoding: 'utf8'
      });
      assert.equal(result.status, 0, result.stderr);
      const content = fs.readFileSync(generatedPath, 'utf8');
      assert.match(content, /<key>PayloadType<\/key><string>com\.apple\.webClip\.managed<\/string>/);
      assert.match(content, /<key>Label<\/key><string>Chilko TV Remote<\/string>/);
      const uuids = [...content.matchAll(/<key>PayloadUUID<\/key><string>([0-9A-F-]+)<\/string>/g)].map((match) => match[1]);
      assert.equal(uuids.length, 2);
      if (firstUuids) assert.notDeepEqual(uuids, firstUuids);
      firstUuids = uuids;
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('profile generator rejects a non-HTTPS website URL', () => {
  const result = spawnSync(process.execPath, [path.join(__dirname, '..', 'generate-remote-profile.js'), 'http://example.com/'], {
    env: { ...process.env, CHILKO_REMOTE_URL: '', CHILKO_PROFILE_OUTPUT: path.join(os.tmpdir(), 'invalid-profile.mobileconfig') },
    encoding: 'utf8'
  });
  assert.notEqual(result.status, 0);
});
