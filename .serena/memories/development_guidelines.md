# Development Guidelines & Patterns

## Design Patterns & Architecture

### Component Design Principles
- **Single Responsibility**: Each component has one clear purpose
- **Props Down, Events Up**: Data flows down, events bubble up
- **Composition over Inheritance**: Use composition for flexibility
- **Custom Hooks**: Extract logic into reusable hooks

### State Management Strategy
- **Local State**: useState/useReducer for component-specific state
- **Global State**: Context API or Zustand for shared state
- **Persistence**: localStorage for deck saves, session data
- **Real-time**: WebSocket state (Phase 5) for multiplayer sync

### TypeScript Patterns
```typescript
// Interface-first development
interface PokemonCard {
  id: string;
  name: string;
  type: CardType;
  hp?: number;
  attacks?: Attack[];
  imageUrl: string;
}

// Strict typing for props
interface CardProps {
  card: PokemonCard;
  isSelected: boolean;
  onSelect: (cardId: string) => void;
}

// Custom hook pattern
function useCardActions() {
  // Logic here
  return { selectCard, moveCard, drawCard };
}
```

## Development Methodology

### Phase-Based Development
1. **MVP First**: Get basic functionality working
2. **Iterative Enhancement**: Add features incrementally  
3. **User Testing**: Test with friends early and often
4. **Refactor**: Improve code quality between phases

### Component Development Flow
1. **Define Types**: Create TypeScript interfaces first
2. **Build Component**: Implement basic functionality
3. **Add Styling**: Make it visually appealing
4. **Add Interactions**: Handle user events
5. **Optimize**: Performance and accessibility improvements

### Code Quality Standards
- **No `any` types**: Use proper TypeScript typing
- **Error Boundaries**: Handle React component errors
- **Accessibility**: Basic a11y considerations (ARIA labels, keyboard nav)
- **Performance**: Optimize renders, lazy load images
- **Security**: No inline styles with user input, sanitize data

## Specific Project Guidelines

### Card Image Handling
- Images stored in `public/images/cards/`
- Lazy loading for performance
- Fallback images for loading errors
- Consistent naming convention

### Game State Management
- Immutable state updates
- Clear action types and reducers
- Separate UI state from game logic
- Transaction-like updates for consistency

### Responsive Design
- Mobile-first approach
- Card sizing based on screen size
- Touch-friendly interactions
- Landscape/portrait mode support

### Animation & UX
- Smooth card movements
- Visual feedback for interactions
- Loading states for async operations
- Clear turn indicators

## Testing Strategy (Future)

### Unit Testing
- Component rendering tests
- Hook logic testing
- Utility function tests
- Type checking validation

### Integration Testing  
- Game flow testing
- Card interaction testing
- State synchronization testing

### E2E Testing
- Complete game scenarios
- Multiplayer flow testing
- Cross-browser compatibility

## Performance Considerations
- **Image Optimization**: Compress card images, use appropriate formats
- **Code Splitting**: Lazy load components for different game phases
- **State Optimization**: Avoid unnecessary re-renders
- **Memory Management**: Clean up event listeners, timers
- **Bundle Size**: Monitor and optimize bundle size