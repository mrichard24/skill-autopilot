const { after, test } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const hook = path.join(__dirname, '..', 'hooks', 'check-skills.js');
const config = fs.mkdtempSync(path.join(os.tmpdir(), 'autopilot-test-'));
after(() => fs.rmSync(config, { recursive: true }));
const run = (session_id, file_path, extra) => {
  const input = typeof file_path === 'string' ? JSON.stringify({ session_id, cwd: '/work/test/app', tool_input: { file_path }, ...extra }) : 'not json';
  const r = spawnSync(process.execPath, [hook], { input, encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: config } });
  assert.strictEqual(r.status, 0);
  return r.stdout.includes('"deny"');
};

test('pauses the first edit of each kind, once per session', () => {
  const s = randomUUID();
  assert.strictEqual(run(s, '/work/test/app/public/index.html'), true);
  assert.strictEqual(run(s, '/work/test/app/public/site.css'), false);
  assert.strictEqual(run(s, '/work/test/app/src/a.test.js'), true);
  assert.strictEqual(run(randomUUID(), '/work/test/app/public/index.html'), true);
});

test('lets other edits through', () => {
  const s = randomUUID();
  assert.strictEqual(run(s, '/work/test/app/package.json'), false);
  assert.strictEqual(run(s, '/work/test/app/server.js'), false);
  assert.strictEqual(run(s, '/home/me/.claude/projects/app/memory/MEMORY.md'), false);
  assert.strictEqual(run(s, '/work/test/app/index.html', { agent_id: 'a1' }), false);
  assert.strictEqual(run(s, null), false);
});

test('covers any file type, including ones it has no name for', () => {
  const s = randomUUID();
  for (const f of ['README.md', 'export.py', 'main.go', 'Dockerfile', 'db/001.sql']) {
    assert.strictEqual(run(s, '/work/test/app/' + f), true, f);
  }
  assert.strictEqual(run(s, '/work/test/app/other.py'), false);
});

test('a skill loaded just before an edit skips that pause only', () => {
  const s = randomUUID();
  const load = (skill) => run(s, '', { tool_name: 'Skill', tool_input: { skill } });
  assert.strictEqual(load('frontend-design:frontend-design'), false);
  assert.strictEqual(run(s, '/work/test/app/index.html'), false);
  assert.strictEqual(run(s, '/work/test/app/export.py'), true);
  // Loaded because of the pause: covers the retry, not the next kind.
  load('python-scripts');
  assert.strictEqual(run(s, '/work/test/app/export.py'), false);
  assert.strictEqual(run(s, '/work/test/app/README.md'), true);
  // Used on plain JavaScript, so it does not cover the tests.
  load('bug-hunting');
  assert.strictEqual(run(s, '/work/test/app/server.js'), false);
  assert.strictEqual(run(s, '/work/test/app/server.test.js'), true);
  load('skill-autopilot:skill-autopilot');
  assert.strictEqual(run(s, '/work/test/app/001.sql'), true);
});

test('clears old sessions and keeps recent ones', () => {
  const [old, recent] = ['old', 'recent'].map((n) => path.join(config, 'skill-autopilot', n));
  for (const d of [old, recent]) fs.mkdirSync(d, { recursive: true });
  fs.utimesSync(old, 0, 0);
  run(randomUUID(), '/work/test/app/index.html');
  assert.strictEqual(fs.existsSync(old), false);
  assert.strictEqual(fs.existsSync(recent), true);
});

test('handles Windows paths', () => {
  assert.strictEqual(run(randomUUID(), 'C:\\app\\ui\\Home.tsx', { cwd: 'C:\\app' }), true);
});
