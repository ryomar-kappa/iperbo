# Task Completion Checklist

## When Any Task is Completed

### Code Quality Checks (Required)
1. **Lint Check**
   ```bash
   npm run lint
   ```
   - Must pass without errors
   - Fix any TypeScript or React violations
   - Ensure consistent code style

2. **TypeScript Compilation**
   ```bash
   npm run build
   ```
   - Must compile without TypeScript errors
   - Check for any type issues
   - Verify production build works

3. **Development Server Test**
   ```bash
   npm run dev
   ```
   - Ensure dev server starts without errors
   - Verify hot module replacement works
   - Test basic functionality

### Code Review Standards
- **Type Safety**: No `any` types without justification
- **React Best Practices**: Proper hook usage, component patterns
- **Error Handling**: Handle edge cases and errors gracefully
- **Performance**: No obvious performance issues
- **Accessibility**: Basic accessibility considerations

### Git Workflow
```bash
# Before committing
git status              # Check what files changed
git diff                # Review all changes
git add .               # Stage changes
git commit -m "feat: descriptive commit message"
git push origin branch-name
```

### Documentation Updates
- Update component JSDoc comments if applicable
- Update README.md if new features added
- Document any new dependencies or setup requirements

## Phase-Specific Completion Criteria

### Phase 1 (Current) - Basic UI
- [ ] All components render without errors
- [ ] Card images display correctly
- [ ] Responsive design works on mobile/desktop
- [ ] TypeScript types are properly defined
- [ ] No console errors in browser
- [ ] ESLint passes cleanly

### Future Phases
- **Phase 2**: Drag & drop functionality works, turn management functional
- **Phase 3**: Deck builder saves/loads properly, card search works
- **Phase 4**: Local multiplayer game loop functional
- **Phase 5**: WebSocket connection stable, real-time sync works

## Emergency Rollback
```bash
git log --oneline -10    # See recent commits
git reset --hard HEAD~1  # Rollback one commit (dangerous!)
git revert <commit-hash> # Safe rollback with new commit
```