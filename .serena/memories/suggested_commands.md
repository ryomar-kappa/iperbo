# Suggested Commands for Development

## Daily Development Commands

### Start Development Server
```bash
npm run dev
# Starts Vite dev server with hot module replacement
# Usually runs on http://localhost:5173
```

### Build for Production
```bash
npm run build
# Compiles TypeScript and builds optimized production bundle
# Output goes to dist/ directory
```

### Code Quality Checks
```bash
npm run lint
# Runs ESLint on the entire codebase
# Checks TypeScript and React best practices
```

### Preview Production Build
```bash
npm run preview  
# Serves the production build locally for testing
# Useful for final verification before deployment
```

## Development Workflow Commands

### Package Management
```bash
npm install              # Install dependencies
npm install <package>    # Add new dependency
npm install -D <package> # Add dev dependency
npm update               # Update all dependencies
```

### Git Workflow (Recommended from project plans)
```bash
git checkout -b feature/phase1-basic-ui  # Create feature branch
git add .                               # Stage changes
git commit -m "feat: add game board component"  # Commit with descriptive message
git push origin feature/branch-name     # Push to remote
```

## macOS-Specific System Commands
```bash
# File operations
ls -la                   # List files with details
find . -name "*.tsx"     # Find React components
grep -r "text" src/      # Search in source files
open .                   # Open current directory in Finder
open -a "VS Code" .      # Open project in VS Code

# Process management  
lsof -ti:5173            # Find process using port 5173
kill -9 <PID>            # Kill process by ID
```

## Project-Specific Commands

### Asset Management
```bash
# Copy card images to public directory (when ready)
cp サーナイトデッキ/*.jpg public/images/cards/

# Optimize images (if needed)
# Consider using tools like imagemin or next-optimized-images
```

### TypeScript Specific
```bash
npx tsc --noEmit         # Type check without building
npx tsc --watch          # Watch mode for type checking
```

## Testing Commands (Future)
```bash
# Will likely add these in later phases:
# npm test                # Run tests
# npm run test:watch      # Run tests in watch mode  
# npm run test:coverage   # Generate coverage report
```