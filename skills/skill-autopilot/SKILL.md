---
name: skill-autopilot
description: Use when starting any task, or when the work moves to a different kind of work (backend to UI, code to docs, building to deploying), and the user has not named a skill.
---

# Skill Autopilot

The user installed skills so they would get used. They should never have to know a skill's name or when to call it. Choosing is your job.

## When to check

Check the available skills list at these two moments:

1. **Before your first action on a task.**
2. **Before your first edit of a new kind in this session**: the first UI file, test, migration, document, chart, deploy config, and so on. Long sessions drift, and a skill that did not fit the opening request may fit now.

## How to choose

1. Name the work to yourself: what will be produced or changed? Judge by that, not by the words in the request. "Build this PRD" is UI work once it reaches a page.
2. Compare it with every skill description on the list, including plugin skills.
3. Load the most specific match with the Skill tool **before** doing the work. When several overlap, load one. Add a second only if it covers a different part of the job.
4. Tell the user in one line: `Using <skill> for <reason>.`

If nothing matches, carry on without mentioning it. If a skill is already loaded, follow it without loading it again.

## Limits

- The user's instructions and the project's own conventions win over any skill.
- Skills marked as run only by the user stay that way: name the command and let the user run it.

## Example

Request: "Run this locally so I can see it, then make the dashboard less cramped."

- Running it: check the list. A skill for launching apps matches, so load it.
- Before the first stylesheet edit: check again. Three design skills match. Load the one for building interfaces, not the ones for logos or banners.
