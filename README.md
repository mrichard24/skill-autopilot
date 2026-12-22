# Skill Autopilot

**You install skills. Claude picks them.**

You shouldn't have to know every skill you have and when to call it. Installing a skill only puts it on a list that Claude may or may not check, so good skills sit unused or load halfway through the job.

Skill Autopilot is a small Claude Code plugin that tells Claude to check that list before it starts a task, and again when the work changes, such as from backend to UI. Claude loads the best match and tells you in one line which skill it is using.

## Install

In Claude Code, send these as two separate messages:

```
/plugin marketplace add mrichard24/skill-autopilot
```
```
/plugin install skill-autopilot@skill-autopilot
```

Then start a new session and ask for things in plain words. New skills are covered automatically.

## What it does on your machine

- One [skill](skills/skill-autopilot/SKILL.md): the rules for when to check and how to choose.
- One [hook](hooks/hooks.json): prints that file into Claude's context when a session starts, resumes, clears or compacts. Without it, Claude would have to remember to load the skill that reminds it to load skills.

It makes no network calls, writes no files and collects nothing.

## Limits

- This is an instruction, not a guarantee. If Claude misses a skill, say "check your skills".
- It can only pick from skills you have installed, and it relies on their descriptions. A vague description is easy to miss.
- Subagents do not receive the rule.

## Remove

```
/plugin uninstall skill-autopilot@skill-autopilot
```

## License

MIT
