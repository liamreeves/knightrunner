# ♞ Knight Runner

A chess-themed infinite runner for mobile — built with React Native, Expo Dev Build, and a custom **2.5-Move Solvability Engine**.

## Architecture

```
src/
├── types/          ← All TypeScript interfaces & constants (BoardPosition, PieceType, etc.)
├── constants/      ← Colors, economy values, skin definitions, ad IDs
├── engine/         ← 🧠 SolvabilityEngine.ts — the core procedural generator
├── store/          ← Zustand state management (gameStore.ts)
├── hooks/          ← useGameLoop, useAdManager
├── components/
│   ├── board/      ← BoardRenderer (8×N scrolling chess grid)
│   ├── knight/     ← KnightPiece (arc jump animation + skin system)
│   ├── ui/         ← HUD (score, economy, mode toggle, pause)
│   └── ads/        ← BannerAdBar
└── screens/        ← MainMenu, Game, Death, Pause, Shop
```

## The 2.5-Move Solvability Engine

Every generated row is verified against a 3-tier look-ahead before placement:

| Check | Description |
|-------|-------------|
| **Move 1** | ≥1 legal L-jump from current knight position is safe |
| **Move 2** | From each Move-1 square, ≥1 follow-up safe square exists |
| **Move 2.5 Buffer** | From each Move-2 square, ≥1 L-jump points *forward* (prevents backward-only traps) |

If a candidate row fails the check, pieces are iteratively removed until solvable.
Fallback: an empty row is generated (guarantees zero dead-ends).

## Game Modes

| Mode | Description |
|------|-------------|
| 🛡 **Squire** | Green highlights = valid jumps. Red overlay = attack zones |
| 👑 **Grandmaster** | No indicators — player must mentally calculate danger zones |

## Economy

| Currency | Symbol | Use |
|----------|--------|-----|
| **Nakamula** | 👑 NAK | Premium — buy skins, revive (10 NAK) |
| **Rook Bucks** | 🏰 RB | Soft — earned per rank scrolled, via rewarded ads |

## Skins System

5 Knight skins with unique colors and emissive glows:
- **Classic White** (free)
- **Shadow Knight** — 50 NAK
- **Golden Rider** — 100 NAK
- **Cyber Stallion** — 150 NAK
- **Phantom** (Ghost) — 200 NAK

## Ads (Google AdMob)

| Ad Type | Trigger |
|---------|---------|
| Banner | During gameplay (bottom) |
| Interstitial | Post-run (1.2s delay after death) |
| Rewarded Video | "Second Life" revive screen |

## Development Setup

```bash
# Install dependencies
npm install

# Start dev client
npx expo start --dev-client

# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Building (EAS)

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile development
eas build --platform ios --profile development
```

## Test Results

```
Tests:  23 passed, 23 total
Engine: 93% line coverage
TypeScript: 0 errors
```

---

## Milestone Progress

- [x] **M1** — Scaffold, Dev Client config, app.json
- [x] **M2** — Movement system, grid, coordinate mapping
- [x] **M3** — 2.5-Move Solvability Engine (fully tested)
- [x] **M4** — UI, Economy, Skins Shop, Mode System
- [x] **M5** — Ads integration, Death/Revive screen, Persistence
- [ ] **M6** — Sound effects, haptics, leaderboard
- [ ] **M7** — EAS production build + store submission
