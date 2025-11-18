# State Management & API Integration

## Overview

The MT5 Dashboard now uses **TanStack Query** (React Query) for server state management and **Zustand** for client state management.

## Architecture

### TanStack Query (React Query)
- **Purpose**: Server state management, data fetching, caching, and synchronization
- **Location**: `/lib/hooks/use-mt5-accounts.ts`
- **Provider**: `/lib/providers/query-provider.tsx`

### Zustand
- **Purpose**: Client-side state management (user info, UI state)
- **Location**: `/lib/stores/user-store.ts`

## Setup

### 1. TanStack Query Provider

The `QueryProvider` is wrapped around the entire app in `app/layout.tsx`:

```tsx
import { QueryProvider } from "@/lib/providers/query-provider"

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
```

### 2. Query Configuration

Default settings in `query-provider.tsx`:
- **Stale Time**: 60 seconds
- **Refetch on Window Focus**: Disabled
- **React Query Devtools**: Enabled in development

## Usage

### Fetching MT5 Accounts

```tsx
"use client"

import { useMT5Accounts } from "@/lib/hooks/use-mt5-accounts"

export function AccountsPage() {
  const { data, isLoading, error } = useMT5Accounts()

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error loading accounts</div>

  return (
    <div>
      {data?.map((account) => (
        <div key={account._id}>{account.broker}</div>
      ))}
    </div>
  )
}
```

### Adding MT5 Account

```tsx
"use client"

import { useAddMT5Account } from "@/lib/hooks/use-mt5-accounts"

export function AddAccountDialog() {
  const addAccount = useAddMT5Account()

  const handleSubmit = async (data) => {
    try {
      await addAccount.mutateAsync({
        broker: data.broker,
        server: data.server,
        accountNumber: data.accountNumber,
        password: data.password,
      })
      // Success! Query will auto-refetch
    } catch (error) {
      // Handle error
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button disabled={addAccount.isPending}>
        {addAccount.isPending ? "Adding..." : "Add Account"}
      </button>
    </form>
  )
}
```

### Using Zustand Store

```tsx
"use client"

import { useUserStore } from "@/lib/stores/user-store"

export function UserProfile() {
  const user = useUserStore((state) => state.user)
  const setUser = useUserStore((state) => state.setUser)
  const clearUser = useUserStore((state) => state.clearUser)

  return (
    <div>
      <p>{user?.name}</p>
      <button onClick={clearUser}>Logout</button>
    </div>
  )
}
```

## API Hooks

### `useMT5Accounts()`

Fetches all MT5 accounts for the authenticated user.

**Returns:**
```typescript
{
  data: MT5AccountResponse[] | undefined
  isLoading: boolean
  error: Error | null
  refetch: () => void
}
```

**Features:**
- Automatic caching
- Background refetching
- Error handling
- Loading states

### `useAddMT5Account()`

Mutation hook for adding new MT5 accounts.

**Returns:**
```typescript
{
  mutate: (data) => void
  mutateAsync: (data) => Promise<any>
  isPending: boolean
  isError: boolean
  error: Error | null
}
```

**Features:**
- Automatic query invalidation on success
- Optimistic updates support
- Error handling
- Loading states

## Data Flow

```
User Action → API Call → TanStack Query → Cache Update → UI Update
     ↓
Zustand Store (for client state)
```

### Example: Adding an Account

1. User fills form and clicks "Add Account"
2. `useAddMT5Account().mutateAsync()` called
3. POST request sent to `/api/mt5-accounts`
4. On success:
   - Query cache invalidated
   - `useMT5Accounts()` auto-refetches
   - UI updates with new data
5. On error:
   - Error state set
   - User notified

## Benefits

### TanStack Query
✅ Automatic caching and background updates
✅ Deduplication of requests
✅ Automatic retry logic
✅ Loading and error states
✅ DevTools for debugging
✅ Optimistic updates support

### Zustand
✅ Simple and lightweight
✅ No boilerplate
✅ TypeScript support
✅ Persistence support
✅ No Provider needed (except for persistence)

## Best Practices

### 1. Query Keys
Always use consistent query keys:
```typescript
queryKey: ['mt5-accounts'] // Good
queryKey: ['accounts'] // Avoid - too generic
```

### 2. Error Handling
Always handle errors in UI:
```typescript
if (error) {
  return <ErrorMessage error={error} />
}
```

### 3. Loading States
Show loading indicators:
```typescript
if (isLoading) {
  return <Skeleton />
}
```

### 4. Mutations
Use `mutateAsync` for form submissions:
```typescript
const handleSubmit = async (data) => {
  try {
    await mutation.mutateAsync(data)
    // Success handling
  } catch (error) {
    // Error handling
  }
}
```

### 5. Zustand Selectors
Use selectors to prevent unnecessary re-renders:
```typescript
// Good - only re-renders when user.name changes
const userName = useUserStore((state) => state.user?.name)

// Avoid - re-renders on any store change
const store = useUserStore()
```

## Debugging

### React Query Devtools

Access devtools in development:
- Opens automatically in bottom-right corner
- Shows all queries and their states
- Inspect cache data
- Manually trigger refetches

### Zustand DevTools

Add Redux DevTools support:
```typescript
import { devtools } from 'zustand/middleware'

export const useUserStore = create<UserState>()(
  devtools(
    persist(
      (set) => ({
        // ... store implementation
      }),
      { name: 'user-storage' }
    ),
    { name: 'UserStore' }
  )
)
```

## Migration from Static Data

### Before (Static Data):
```typescript
const accounts = [
  { id: 1, broker: "Exness", ... },
  { id: 2, broker: "IC Markets", ... },
]
```

### After (TanStack Query):
```typescript
const { data: accounts } = useMT5Accounts()
```

## Next Steps

1. **Add More Hooks**:
   - `useDashboardStats()` for overview metrics
   - `useTradeHistory()` for trade history
   - `useAccountDetails(id)` for single account

2. **Implement Optimistic Updates**:
   - Update UI immediately on mutation
   - Rollback on error

3. **Add WebSocket Support**:
   - Real-time data updates
   - Integrate with TanStack Query

4. **Enhance Error Handling**:
   - Retry logic
   - Error boundaries
   - Toast notifications

## Resources

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Zustand Docs](https://docs.pmnd.rs/zustand)
- [React Query Best Practices](https://tkdodo.eu/blog/practical-react-query)
