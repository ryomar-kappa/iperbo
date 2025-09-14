# Technology Stack

## Frontend Framework
- **React 19.1.1** - Main UI framework
- **TypeScript 5.8.3** - Type safety and better DX
- **Vite 7.1.2** - Build tool and dev server

## Development Tools
- **ESLint 9.33.0** - Code linting with TypeScript ESLint
- **@vitejs/plugin-react 5.0.0** - React support for Vite

## Build System
- **Vite** - Fast build tool with HMR (Hot Module Replacement)
- **TypeScript compiler** - Strict mode enabled
- **ES2022** target with ESNext modules

## ESLint Configuration
- Uses flat config format with `typescript-eslint`
- React hooks rules enabled
- React refresh plugin for development
- Strict TypeScript checking enabled

## Project Structure (Planned)
```
src/
├── components/          # UI components
│   ├── game/           # Game-related components  
│   ├── card/           # Card components
│   └── ui/             # Generic UI components
├── hooks/              # Custom React hooks
├── store/              # State management
├── services/           # API & WebSocket services
├── types/              # TypeScript type definitions
├── data/               # Game data and card database
└── utils/              # Utility functions
```

## Future Additions (Later Phases)
- State management: Zustand or Context API
- Drag & Drop: react-dnd or react-beautiful-dnd
- WebSocket: socket.io-client
- Styling: Potentially Tailwind CSS