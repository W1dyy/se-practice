# AGENTS.md — Smart Campus room catalog checker

Read this file before you change anything in `sis-05/project/`, and follow it over your general habits.

## Purpose

A small React + TypeScript page (Vite) that filters a fictional catalog of four campus rooms by
capacity and equipment, and tells a student whether the chosen room is free for a requested time.
Teaching project: no login, no database, no network calls, no real people or rooms.

## Architecture

- `src/rooms.ts` — data only: the `Room` and `Interval` types, `EQUIPMENT`, the fictional `ROOMS`.
- `src/booking.ts` — the availability rules: `canBook` (start < end inside the day, start after now,
  at most 120 minutes, not blocked, no overlap; touching is not an overlap) and `checkRoom`.
- `src/filter.ts` — `filterRooms`: capacity ≥ attendees and ALL selected equipment. Blocked rooms stay listed; `checkRoom` reports them Unavailable.
- `src/time.ts` — form helpers: `toMinutes`, `fmt`, `readTimes`.
- `src/App.tsx` — the page: form state and rendering only; it imports every rule.
- `src/main.tsx` — the entry point that renders `App`.
- `src/*.test.ts` — Vitest suites, each with its own fixed test catalog.

## Setup

- Node 18 or newer. From `sis-05/project/`: `npm install` (uses `package-lock.json`).

## Safe commands

- Tests: `npx vitest run` (same as `npm test`)
- Type check: `npx tsc --noEmit`
- Build: `npm run build`
- Run the page: `npm run dev`

## Coding conventions

- TypeScript, functional React components, no classes.
- Rules are pure functions in `booking.ts` / `filter.ts`: they read their inputs and never change them.
- The UI holds no rule of its own; it imports from the rule modules.
- Times are minutes after midnight (600 = 10:00). All data is fictional.

## Test expectations

- Run `npx vitest run` and `npx tsc --noEmit` before you propose a change as done; all tests must pass.
- A change to a rule comes with a test whose title names the requirement or risk it covers.
- Never delete, skip or weaken an existing test to make a change pass.

## Forbidden actions

- Never commit secrets: no API keys, tokens, passwords or `.env` files.
- Never deploy or publish the project to production or any public host.
- Never run destructive commands: no `rm -rf`, `git reset --hard`, force-push or deleting files outside your change.
- Never add, remove or upgrade a dependency or package without human review of the change to `package.json` and `package-lock.json`; do not run `npm update` or `npm audit fix`.
- Do not merge or push to `main`; a human reviews and approves every pull request before merge.
