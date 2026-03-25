---
name: smart-commit
description: Analyzes git changes and generates conventional commit messages following best practices. Use when user asks to commit changes, create a commit, or write a commit message.
---

# Smart Commit Skill

This skill helps you create well-structured git commits following the Conventional Commits specification.

## When to Use

Activate this skill when the user:
- Asks to "commit" or "create a commit"
- Requests a commit message
- Says "git commit" or similar git workflow commands

## Workflow

1. **Check Git Status**
   - Run `git status` to see what files have changed
   - Identify staged vs unstaged changes

2. **Analyze Changes**
   - Run `git diff` (for unstaged) or `git diff --staged` (for staged)
   - Understand what was modified, added, or deleted

3. **Generate Commit Message**
   Follow Conventional Commits format:
   ```
   <type>(<scope>): <subject>
   
   <body>
   
   <footer>
   ```

   **Types:**
   - `feat`: New feature
   - `fix`: Bug fix
   - `docs`: Documentation changes
   - `style`: Code style changes (formatting, etc.)
   - `refactor`: Code refactoring
   - `test`: Adding or updating tests
   - `chore`: Maintenance tasks
   - `perf`: Performance improvements

4. **Stage Changes (if needed)**
   - If changes are unstaged, ask user if they want to stage all or specific files
   - Run `git add <files>` as needed

5. **Create Commit**
   - Run `git commit -m "<message>"`
   - Confirm commit was successful

## Guidelines

- Keep subject line under 50 characters
- Use imperative mood ("add" not "added")
- Capitalize first letter of subject
- No period at end of subject
- Separate subject from body with blank line
- Wrap body at 72 characters
- Explain what and why, not how

## Examples

### Feature Addition
```
feat(auth): add JWT token refresh mechanism

Implement automatic token refresh to improve user experience
by preventing unexpected logouts during active sessions.

Closes #123
```

### Bug Fix
```
fix(api): resolve null pointer exception in user endpoint

Add null check before accessing user.profile to prevent
crashes when profile data is missing.
```

### Documentation
```
docs(readme): update installation instructions

Add Windows-specific setup steps and troubleshooting section
for common npm installation issues.
```

## Best Practices

1. Always review the diff before committing
2. Make atomic commits (one logical change per commit)
3. Write clear, descriptive messages
4. Reference issue numbers when applicable
5. Ask user for clarification if changes are complex
