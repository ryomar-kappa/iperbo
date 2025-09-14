# Code Style and Conventions

## TypeScript Configuration
- **Strict mode enabled** - All strict TypeScript checks active
- **ES2022 target** with DOM libraries
- **React JSX** transformation
- **No unused locals/parameters** - Enforced by compiler
- **Verbatim module syntax** - Import/export preservation

## ESLint Rules
- **TypeScript ESLint recommended** - Standard TS rules
- **React hooks rules** - Ensures proper hook usage
- **React refresh plugin** - Development hot reloading support
- **Browser globals** - Web environment configuration

## File Organization
- **Component files**: `.tsx` extension for React components
- **Utility files**: `.ts` extension for pure TypeScript
- **Modular imports** - ESNext module system
- **Type definitions**: Separate `.ts` files in `types/` directory

## Naming Conventions (Inferred from React/TS standards)
- **Components**: PascalCase (e.g., `GameBoard`, `CardImage`)
- **Files**: PascalCase for components, camelCase for utilities
- **Variables/Functions**: camelCase
- **Types/Interfaces**: PascalCase
- **Constants**: UPPER_SNAKE_CASE

## Code Quality Standards
- **Type safety first** - No `any` types without justification
- **React best practices** - Proper hook usage, component patterns
- **Modern JavaScript** - ES2022 features, async/await
- **Import organization** - Clear module boundaries

## Development Patterns (From project plans)
- **Component-driven development** - Reusable UI components
- **Custom hooks** - Logic separation and reusability
- **Type-first approach** - Define interfaces before implementation
- **Progressive enhancement** - Start simple, add complexity gradually