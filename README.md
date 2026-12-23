# Skill Autopilot

**You install skills. Claude picks them.**

![The same request run twice. Without the plugin, Claude writes a plain page and loads no skill. With it, the first page edit is paused once, Claude loads frontend-design, then writes a styled page.](assets/demo.gif)

You shouldn't have to know every skill you have and when to call it. Installing a skill only puts it on a list that Claude may or may not check, so good skills sit unused or load halfway through the job.

Skill Autopilot is a small Claude Code plugin that tells Claude to check that list before it starts a task, and again when the work changes, such as from backend to UI.

## Does it work?

In a small test, Claude was asked to do jobs that include a web page without mentioning design. This is how often it loaded a design skill before its first page edit went through:

| | Loaded a design skill in time |
|---|---|
| Without the plugin | 0 of 17 |
| With the plugin | 18 of 20 |

In both misses, Claude was told to check its skills and decided a small internal page needed no design skill. On a small bug fix, neither side loaded a design skill (3 runs each).

This was one model (Claude Sonnet 5), three web page requests and eight design skills installed. Each request ran five times per side, plus five extra full runs with the plugin and three without. One more run without the plugin stopped to ask a question, so it is not counted. The test measured whether a skill was loaded, not whether the result was better.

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
  - **Before the first edit of each kind** (web page or app UI, tests, deployment, database), it [pauses the edit once](hooks/check-skills.js) and tells Claude to check your skills. Claude then loads one, or repeats the edit and it goes through.

It makes no network calls and collects nothing. To remember which kinds it has checked, it writes empty marker files to a `skill-autopilot` folder in your system's temp directory.

## Limits

- This is an instruction, not a guarantee. If Claude misses a skill, say "check your skills".
- It can only pick from skills you have installed, and it relies on their descriptions. A vague description is easy to miss.
- Each pause costs one repeated edit, up to four per session.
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
