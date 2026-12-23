# Skill Autopilot

**You install skills. Claude picks them.**

![A real session: Claude starts a web page without its design skill, the edit is paused once, Claude loads the skill and writes a different page. Then one job with six kinds of work: without the plugin 12 of 20 runs used every skill, with it 11 of 12 did.](assets/demo.gif)

You shouldn't have to know every skill you have and when to call it. Installing a skill only puts it on a list that Claude may or may not check, so good skills sit unused or load halfway through the job.

Skill Autopilot is a small Claude Code plugin that tells Claude to check that list before it starts a task, and again when the work changes, such as from backend to UI.

## Does it work?

Claude does use skills on its own, but not reliably. These tests counted how often it loaded the matching skill before doing that part of the work.

| | Without the plugin | With version 0.2 |
|---|---|---|
| One big request, six kinds of work | 91 of 119 (76%) | 70 of 71 (99%) |
| Requests that include a web page but never mention design | 0 of 19 | 18 of 19 |
| Short requests with one clearly matching skill | 21 of 21 | 20 of 21 |

So on short, clear requests you may not need it. It helps when one kind of work is buried inside a bigger job. The six kinds were bug fixing, tests, database, API docs, a Python script and a container.

The big request cost $0.25 on average with the plugin and $0.22 without (12 runs each). The extra comes from loading the missed skills and repeating paused edits. A small web page request cost about twice as much ($0.13 against $0.06, 4 and 2 runs), because Claude loads a design skill and rewrites the page.

These are small tests on one model, Claude Sonnet 5. Apart from the web page test, they used short skills written for the purpose. They measure whether a skill was loaded, not whether the result was better.

## Install

In Claude Code, send these as two separate messages:

```
/plugin marketplace add mrichard24/skill-autopilot
```
```
/plugin install skill-autopilot@skill-autopilot
```

The hook needs [Node.js](https://nodejs.org) on your PATH. Without it, you still get the session rule, but not the pause described below.

Then start a new session and ask for things in plain words. New skills are covered automatically.

## What it does on your machine

- One [skill](skills/skill-autopilot/SKILL.md): the rules for when to check and how to choose.
- Two [hooks](hooks/hooks.json):
  - **At session start**, it prints that file into Claude's context.
  - **Before the first edit of each kind of file** (UI, tests, database, deployment, docs, Python and so on), it [pauses the edit once](hooks/check-skills.js) and tells Claude to check your skills. Claude then loads one, or repeats the edit and it goes through. To save tokens, it skips the pause if Claude loaded a skill just before that edit. Plain JavaScript and TypeScript, settings and data files are never paused.

It makes no network calls and collects nothing. To remember what it has checked, it writes empty files, named after file kinds and loaded skills, to `~/.claude/skill-autopilot`, and clears sessions older than 30 days.

## Limits

- This is an instruction, not a guarantee. If Claude misses a skill, say "check your skills".
- It can only pick from skills you have installed, and it relies on their descriptions. A vague description is easy to miss.
- Each pause costs one repeated edit, at most once per kind of file per session. The session rule adds about 460 tokens.
- Edits made through shell commands or by subagents are not paused.

## Remove

```
/plugin uninstall skill-autopilot@skill-autopilot
```

## Development

```
node --test
```

## License

MIT
