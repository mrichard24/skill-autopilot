// PreToolUse: pause the first edit of each kind of file once per session, so the skills list
// gets checked when the work changes. Any error lets the edit through.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const KINDS = [
  ['tests', /(^|\/)(tests?|__tests__|e2e)\/|[._-](test|spec)\.\w+$/i],
  ['web page or app UI', /\.(html?|css|scss|sass|less|tsx|jsx|vue|svelte|astro)$/i],
  ['deployment', /(^|\/)(Dockerfile|(docker-)?compose[^/]*\.ya?ml)$|\.tf$|\/\.github\/workflows\//i],
  ['database', /\.sql$|\.prisma$/i],
];

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const root = (input.cwd || '').replace(/\\/g, '/') + '/';
  const full = (input.tool_input.file_path || '').replace(/\\/g, '/');
  // Match inside the project only, so a parent folder called "test" does not count.
  const file = full.toLowerCase().startsWith(root.toLowerCase()) ? '/' + full.slice(root.length) : full;
  const kind = KINDS.findIndex(([, re]) => re.test(file));
  if (kind >= 0 && input.session_id && !input.agent_id) {
    const dir = path.join(os.tmpdir(), 'skill-autopilot');
    fs.mkdirSync(dir, { recursive: true });
    // wx throws if the marker exists, which means this kind was already checked.
    fs.writeFileSync(path.join(dir, `${input.session_id.replace(/[^\w-]/g, '')}-${kind}`), '', { flag: 'wx' });
    console.log(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason:
          `Skill Autopilot: this is the first ${KINDS[kind][0]} edit of the session, so it was paused once. ` +
          'Check your available skills list for one that fits this kind of work. If one fits and is not loaded yet, ' +
          'load it with the Skill tool, tell the user in one line which skill you are using, and apply it to this edit. ' +
          'Then make the edit. If none fits, make the same edit again; it will go through.',
      },
    }));
  }
} catch { /* already checked, or unreadable input: let the edit through */ }
