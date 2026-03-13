# AGENTS.md - Developer Guide for This Project

## Overview

This is a Next.js 14 project with TypeScript, Tailwind CSS, and Vitest for testing.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library
- **Package Manager**: pnpm

---

## Commands

### Development

```bash
pnpm dev          # Start development server (http://localhost:3000)
pnpm build        # Build for production
pnpm start        # Start production server
```

### Testing

```bash
pnpm test              # Run tests in watch mode
pnpm test:run          # Run tests once
pnpm test:ui           # Run tests with UI browser
pnpm test:run src/components/Button.test.tsx   # Run single test file
pnpm test:run --grep "Button"    # Run tests matching pattern
```

### Code Quality

```bash
pnpm lint              # Run ESLint
pnpm format            # Format all files with Prettier
pnpm format:check      # Check formatting without changes
```

---

## Code Style Guidelines

### Imports

- Use absolute imports with `@/` prefix (configured in tsconfig.json)
- Order imports: external libraries → internal modules → relative imports
- Group imports with empty lines between groups
- Example:

```typescript
// External
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Internal
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

// Types
import type { User } from '@/types';

// Relative
import { Footer } from './Footer';
```

### Formatting

- Use Prettier for all formatting (configured in `.prettierrc`)
- Line length: 100 characters max
- Use semicolons
- Single quotes for strings
- 2 spaces for indentation
- Always use arrow functions for callbacks
- Prefer implicit returns for single expressions

```typescript
// Good
const double = (x: number) => x * 2;

// Bad
const double = function(x: number) {
  return x * 2;
};
```

### TypeScript

- Always define explicit return types for functions
- Avoid `any`, use `unknown` when type is uncertain
- Use interfaces for object shapes, types for unions/intersections
- Enable strict mode in tsconfig.json

```typescript
// Good
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  // ...
}

// Avoid
function getUser(id: string): any {
  // ...
}
```

### Naming Conventions

- **Files**: PascalCase for components (`Button.tsx`), camelCase for utilities (`formatDate.ts`)
- **Components**: PascalCase (`<Button />`)
- **Variables/Functions**: camelCase
- **Constants**: SCREAMING_SNAKE_CASE
- **React Hooks**: camelCase starting with `use` (`useAuth`, `useCounter`)
- **Types/Interfaces**: PascalCase (`UserProfile`, `ApiResponse`)

### Component Structure

```typescript
// 1. Imports
import { useState } from 'react';
import type { ButtonProps } from './Button.types';

export interface ButtonProps {
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
}

// 2. Component
export function Button({ variant = 'primary', onClick }: ButtonProps) {
  // 3. Hooks
  const [isLoading, setIsLoading] = useState(false);

  // 4. Handlers
  const handleClick = () => {
    setIsLoading(true);
    onClick?.();
  };

  // 5. Render
  return (
    <button className={`btn btn-${variant}`} onClick={handleClick}>
      {isLoading ? 'Loading...' : children}
    </button>
  );
}
```

### Error Handling

- Use try-catch for async operations
- Provide user-friendly error messages
- Log errors for debugging
- Use custom error types for domain errors

```typescript
// Good
try {
  const data = await fetchUser(id);
  return data;
} catch (error) {
  console.error('Failed to fetch user:', error);
  throw new UserNotFoundError(id);
}

// Avoid
try {
  const data = await fetchUser(id);
  return data;
} catch (error) {
  console.log(error); // Too vague
}
```

### React Best Practices

- Use functional components with hooks
- Keep components small and focused (single responsibility)
- Extract reusable logic into custom hooks
- Memoize expensive calculations with `useMemo`
- Memoize callbacks with `useCallback` when passing to child components
- Use TypeScript props interfaces

```typescript
// Good - extracted hook
function useCounter(initial: number) {
  const [count, setCount] = useState(initial);
  const increment = () => setCount(c => c + 1);
  const decrement = () => setCount(c => c - 1);
  return { count, increment, decrement };
}
```

### Testing

- Follow AAA pattern: Arrange, Act, Assert
- Test behavior, not implementation
- Use `user-event` for user interactions
- Mock external dependencies
- Test edge cases

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';

test('should submit form with email and password', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<LoginForm onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText(/email/i), 'test@example.com');
  await user.type(screen.getByLabelText(/password/i), 'password123');
  await user.click(screen.getByRole('button', { name: /submit/i }));

  expect(onSubmit).toHaveBeenCalledWith({
    email: 'test@example.com',
    password: 'password123',
  });
});
```

### Tailwind CSS

- Use utility classes for styling
- Extract repeated class combinations into components
- Use `cn()` utility for conditional classes (install `clsx` and `tailwind-merge`)
- Follow mobile-first approach

```typescript
// Good
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  Click me
</button>

// Extract to component
export function PrimaryButton({ children, ...props }) {
  return (
    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600" {...props}>
      {children}
    </button>
  );
}
```

---

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── page.tsx        # Home page
│   ├── layout.tsx      # Root layout
│   └── globals.css     # Global styles
├── components/         # Reusable components
│   └── ui/            # Base UI components
├── hooks/             # Custom React hooks
├── lib/               # Utilities and helpers
├── types/             # TypeScript type definitions
└── test/              # Test utilities and setup
    └── setup.ts       # Vitest setup
```

---

## Common Tasks

### Creating a New Component

1. Create file in `src/components/`
2. Define props with TypeScript interface
3. Export as named export
4. Create accompanying test file

### Adding a New Page

1. Create folder in `src/app/`
2. Add `page.tsx` for the route
3. Add `layout.tsx` if needed

### Running a Specific Test

```bash
pnpm test:run src/components/Button.test.tsx
```
