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
  ['documentation', /\.(mdx?|rst|adoc)$/i],
];
// Not worth a pause: settings and data. Plain JavaScript rarely has
// a matching skill, and pausing it taught Claude to dismiss the later pauses that matter.
const SKIP = /\.(json|[cm]?[jt]s|lock|txt|env|ini|toml|csv|log)$/i;

// Any other file type is its own kind, so skills for it get checked too.
const kindOf = (file) => {
  if (/\/\.claude\/(projects|plans)\//i.test(file)) return;
  const known = KINDS.find(([, re]) => re.test(file));
  if (known) return known[0];
  if (!SKIP.test(file)) return /\.\w+$/.exec(file)?.[0].toLowerCase();
};

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (input.session_id && !input.agent_id) {
    // Private to the user: a shared temp folder would let others plant links here.
    const home = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'skill-autopilot');
    const dir = path.join(home, input.session_id.replace(/[^\w-]/g, ''));
    const loaded = path.join(dir, 'loaded');
    if (fs.mkdirSync(loaded, { recursive: true, mode: 0o700 })) {
      // First check of this session: clear out sessions untouched for 30 days.
      for (const old of fs.readdirSync(home)) {
        const stale = path.join(home, old);
        if (Date.now() - fs.lstatSync(stale).mtimeMs > 30 * 864e5) fs.rmSync(stale, { recursive: true, force: true });
      }
    }
    const name = (s) => s.replace(/[^\w-]/g, '_');
    const fresh = path.join(dir, 'fresh');

    if (input.tool_name === 'Skill') {
      const skill = input.tool_input.skill;
      if (!/skill-autopilot$/.test(skill)) {
        fs.writeFileSync(fresh, '');
        fs.writeFileSync(path.join(loaded, name(skill)), '', { flag: 'wx' });
      }
    } else {
      // A paused file gets written twice, so a skill loaded just before an edit skips that edit's pause.
      const justLoaded = fs.existsSync(fresh);
      fs.rmSync(fresh, { force: true });
      const root = (input.cwd || '').replace(/\\/g, '/') + '/';
      const full = (input.tool_input.file_path || '').replace(/\\/g, '/');
      // Match inside the project only, so a parent folder called "test" does not count.
      const kind = kindOf(full.toLowerCase().startsWith(root.toLowerCase()) ? '/' + full.slice(root.length) : full);
      if (kind) {
        // wx throws if the marker exists, which means this kind was already checked.
        fs.writeFileSync(path.join(dir, `kind-${name(kind)}`), '', { flag: 'wx' });
        if (!justLoaded) console.log(JSON.stringify({
          hookSpecificOutput: {
            hookEventName: 'PreToolUse',
            permissionDecision: 'deny',
            permissionDecisionReason:
              `Skill Autopilot: this is the first ${kind} edit of the session, so it was paused once. ` +
              'Check your available skills list for one that fits this kind of work. ' +
              `Skills loaded so far this session: ${fs.readdirSync(loaded).join(', ') || 'none'}. ` +
              'Seeing a skill in the list is not loading it. If one fits and is not loaded yet, ' +
              'load it with the Skill tool, tell the user in one line which skill you are using, and apply it to this edit. ' +
              'Then make the edit. If none fits, make the same edit again; it will go through.',
          },
        }));
      }
    }
  }
} catch { /* already checked, or unreadable input: let the edit through */ }
