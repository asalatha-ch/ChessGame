# ChessGame

A local two-player chess web app built with React, Vite, and TypeScript.  
It uses `chess.js` for full legal move validation and game-state logic.

## Features

- Full legal chess moves
- Check, checkmate, and draw detection
- Move history (SAN notation)
- Captured pieces tracking
- Undo and redo
- Restart game
- Local persistence with `localStorage`
- Responsive board and control panel UI

## Tech Stack

- React 18
- Vite 5
- TypeScript
- chess.js
- Vitest + Testing Library

## Getting Started

### Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

### Run tests

```bash
npm run test
```

### Build for production

```bash
npm run build
```

## Project Structure

```text
src/
  components/    UI components (board, panel, move list, captured pieces)
  domain/        Chess game logic wrapper around chess.js
  lib/           Storage helpers
  types/         Shared app types
  App.tsx        App orchestration and interaction flow
  main.tsx       App bootstrap
tests/
  game.test.ts       Domain logic tests
  app.smoke.test.tsx UI smoke test
```

## Gameplay Notes

- Promotion currently defaults to queen.
- This version is local only (no AI, no online multiplayer, no clocks).
