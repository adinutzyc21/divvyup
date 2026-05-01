# DivvyUp

**Live app: [divvyup-six.vercel.app](https://divvyup-six.vercel.app)**

A lightweight, two-person expense splitter. Track shared costs across multiple topics (trips, projects, shared bills), then settle up in one click.

## Features

- **Topics** — organize expenses by context (e.g. "Trip to Japan" with Alex, "Dog expenses" with Ayleen). Each topic is independent.
- **Expense wizard** — add expenses one at a time: name, cost, and who paid (you, them, or split equally).
- **Settlement** — instantly see who owes whom and how much.
- **Inline editing** — edit any expense row directly from the results screen.
- **CSV export** — download expenses as a CSV, including the final settlement result.
- **CSV import** — import a previously exported CSV to restore or override a topic's expenses. The other person's name is inferred automatically from the file when possible.
- **Persistent** — topics and expenses survive page refresh via localStorage.

## Tech

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- CSS Modules (no UI framework)
- No router, no external state library
- localStorage for persistence

## Running locally

```bash
npm install
npm run dev
```

## Notes

- Costs are stored as integer cents internally to avoid floating-point errors.
- Only two people per topic are supported by design. Multi-person splitting would require a different settlement algorithm.
