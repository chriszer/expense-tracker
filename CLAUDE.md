# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Finance Tracker** - A React SPA built with Vite for tracking income and expenses. The app is intentionally imperfect (has bugs, poor UI, messy code) as part of a learning curriculum.

## Commands

| Command           | Description                              |
| ----------------- | ---------------------------------------- |
| `npm install`     | Install dependencies                     |
| `npm run dev`     | Start dev server (http://localhost:5173) |
| `npm run build`   | Build for production                     |
| `npm run lint`    | Run ESLint                               |
| `npm run preview` | Preview production build                 |

## Architecture

### High-Level Architecture

This is a **container-presentational architecture** implementation with a central state management approach:

```
┌─────────────────────────────────────────────────────────────┐
│                        App (Container)                        │
│  ┌────────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │   transactions │  │ form inputs │  │   filter state   │  │
│  │   (data)       │  │             │  │     (state)      │  │
│  └────────────────┘  └──────┬──────┘  └────────┬─────────┘  │
└─────────────────────────────┼──────────────────┼─────────────┘
                              ▼                  ▼
            ┌─────────────────────────────────────────────────┐
            │                    Components                     │
            │  ┌──────────────┐  ┌─────────────┐  ┌──────────┐ │
            │  │SummaryCards  │  │ Transaction │  │Transact- │ │
            │  │(Present. +   │  │   Form      │  │  ionList │ │
            │  │  Business)   │  │  (Present.) │  │(Present. │ │
            │  └──────────────┘  └─────────────┘  │  .+Logi.  │ │
            └────────────────────────────────────────┬─────┬───┘
                                                    │     │
                                             ┌─────┼─────┼─────┐
                                             ▼     ▼     ▼
                                          ┌─────┼─────┼─────┐
                                          │     │     │     │
                                       CSS Components  Data
```

### Component Types and Responsibilities

**Container Components (App):**

- Hold all application state using `useState` hooks
- Manage state lifecycle and derived computations
- Pass data and callbacks down to child components
- Re-renders when state changes

**Presentational Components:**

- **SummaryCards**: Displays financial summary + performs aggregation calculations
- **TransactionForm**: Renders form controls, passes setters as callbacks
- **TransactionList**: Displays transaction table, applies filtering logic

### State Management Pattern

**Centralized State:**

- All state lives in the root `App` component
- Child components receive data via props (unidirectional data flow)
- No prop drilling beyond one level

**Lifted State with Callbacks:**

```
App ─┬─> state: description, amount, type, category
     │
     └─> TransactionForm receives: { description, setDescription, ... }
```

**Derived State:**

- Computed values are derived fresh on each render
- No memoization used (acceptable for small datasets)

### Data Flow

1. **User Action**: User fills form and submits
2. **Validation**: `handleSubmit` checks for required fields
3. **State Update**: New transaction added to `transactions` array
4. **Re-render**: React automatically re-renders all child components
5. **Display**:
   - SummaryCards recalculates totals from updated transactions
   - TransactionList applies filters and renders filtered results

### Communication Patterns

| Pattern        | Direction                     | Example                             |
| -------------- | ----------------------------- | ----------------------------------- |
| Props          | Parent → Child                | `transactions={transactions}`       |
| Callbacks      | Props (child receives setter) | `setAmount={setAmount}`             |
| Event Handling | Child → Parent                | Form submit triggers `handleSubmit` |

### Architectural Decisions

1. **Single-source truth**: All transactions stored in one place (`App.state.transactions`)
2. **Calculation at display layer**: SummaryCards computes totals because it displays them
3. **Filtering with lifted state**: App owns filter state, TransactionList applies logic
4. **No external libraries**: Pure React with hooks - no Redux, Context API, or state libraries
5. **Functional updates**: `.reduce()` and `.filter()` create new arrays immutably

## Key Files

| File                      | Purpose                                         |
| ------------------------- | ----------------------------------------------- |
| `src/App.jsx`             | Main container managing state and orchestration |
| `src/main.jsx`            | React entry point                               |
| `src/SummaryCards.jsx`    | Summary display with built-in calculations      |
| `src/TransactionForm.jsx` | Form for adding transactions                    |
| `src/TransactionList.jsx` | Transaction table with filtering                |
| `src/App.css`             | Application-specific styles                     |
| `src/index.css`           | Global styles and reset                         |
| `vite.config.js`          | Vite bundler configuration                      |
| `eslint.config.js`        | Flat ESLint config with React hooks rules       |

## ESLint Rules

- Uses ESLint flat config with recommended React + React Hooks presets
- Excludes `dist` from linting
- Custom rule: ignores unused vars that start with uppercase (class-like conventions)

## Notable Characteristics

1. **JSX, not TSX** - The main App uses `.jsx` extension despite project having `.tsx` references
2. **No external routing** - Uses conditional rendering or scroll-to-top approach for navigation
3. **Inline styles/data** - Categories and sample transactions are hardcoded
4. **Vite** - Fast HMR, uses ES modules natively
5. **Component naming convention**: PascalCase for components (SummaryCards, TransactionForm)
6. **File organization**: Components live in `src/` directory; imports use `.jsx` extension

## Component Patterns

### SummaryCards Pattern

- **Self-contained calculations**: Component receives raw data (transactions) and computes derived values internally
- **Reduces props surface**: Parent only needs to pass the data source, not every computed value
- **Encapsulated business logic**: Income, expenses, balance calculations live where they're displayed

### TransactionForm Pattern

- **Lifted state with callbacks**: Parent owns form state, child receives setters as props
- **Reusable form template**: Can be adapted for different transaction types
- **Single responsibility**: Only handles form input and submission

### TransactionList Pattern

- **Filter logic in presentation layer**: Filtering is part of how data is displayed
- **Dynamic category list**: Categories rendered dynamically from constant array
- **Chained filtering**: Multiple filters applied sequentially with early return
