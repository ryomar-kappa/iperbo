# Codebase Structure

## Current Directory Layout
```
/Users/takayamaryouma/Project/Pokemon/Pokemon-main/iperbo/
├── サーナイトデッキ/           # Pokémon card images (29 files)
├── .serena/                   # Serena MCP configuration
├── .claude/                   # Claude configuration  
├── public/                    # Static assets
├── .playwright-mcp/           # Playwright MCP configuration
├── src/                       # Source code
│   ├── assets/                # React assets
│   ├── App.tsx                # Main App component
│   ├── main.tsx               # Entry point
│   ├── App.css                # App styles
│   ├── index.css              # Global styles
│   └── vite-env.d.ts          # Vite type definitions
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript project config
├── tsconfig.app.json          # App-specific TS config
├── tsconfig.node.json         # Node-specific TS config
├── vite.config.ts             # Vite configuration
├── eslint.config.js           # ESLint configuration
└── README.md                  # Project documentation
```

## Planned Source Structure (Phase 1+)
```
src/
├── components/
│   ├── game/
│   │   ├── GameBoard.tsx      # Main game layout
│   │   ├── PlayerArea.tsx     # Player's game area  
│   │   └── FieldArea.tsx      # Battle field area
│   ├── card/
│   │   ├── Card.tsx           # Basic card component
│   │   ├── CardImage.tsx      # Card image display
│   │   └── HandCards.tsx      # Hand cards layout
│   └── ui/                    # Reusable UI components
├── hooks/
│   ├── useGameState.ts        # Game state management
│   ├── useCardActions.ts      # Card interaction logic
│   └── useCardImages.ts       # Image loading management
├── store/                     # State management
│   └── gameStore.ts           # Global game state
├── types/
│   └── game.ts                # TypeScript interfaces
├── data/
│   ├── cardDatabase.ts        # Card data
│   └── testDecks.ts           # Test deck data
└── utils/
    └── cardUtils.ts           # Card utility functions
```

## Key Files Currently Present

### Configuration Files
- **package.json**: React 19.1.1, TypeScript 5.8.3, Vite 7.1.2
- **tsconfig.app.json**: Strict TypeScript with ES2022 target
- **eslint.config.js**: TypeScript ESLint with React rules
- **vite.config.ts**: Basic Vite + React configuration

### Source Files (Default Template)
- **src/main.tsx**: React 19 entry point with StrictMode
- **src/App.tsx**: Default counter app (to be replaced)
- **src/App.css & index.css**: Basic styling (to be updated)

### Card Assets
- **サーナイトデッキ/**: 29 Pokémon card images (.jpg format)
  - Includes various Pokémon cards like サーナイトex, キチキギスex
  - Energy cards, trainer cards, and Pokémon cards
  - Ready to be integrated into the card database

## Architecture Principles
- **Component-based**: Modular React components
- **Type-safe**: Strong TypeScript typing throughout
- **Hook-based logic**: Custom hooks for reusable logic  
- **Separation of concerns**: Components, data, logic, and styles separated
- **Progressive enhancement**: Build incrementally from simple to complex