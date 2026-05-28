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

This is a **container-presentational architecture** with a **stateful modal pattern** for delete confirmations:

```
┌─────────────────────────────────────────────────────────────┐
│                        App (Container)                        │
│  ┌────────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │   transactions │  │ form inputs │  │   filter state   │  │
│  │   (data)       │  │             │  │     (state)      │  │
│  └────────────────┘  └──────┬──────┘  └────────┬─────────┘  │
│  ┌────────────────┐         │                  │           │
│  │ modal state    │◄────────┼──────────────────┘           │
│  │ (showDelete,  │           ▼                             │
│  │  idToDelete)  │     ┌─────────────────┐                │
│  └───┬───────────┘     │ DeleteConfirm   │    (Global       │
│      │                  │   Modal        │     Modal)      │
│      └─────────────────►│ (conditionally  │                 │
│                         │   rendered)     │                 │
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

#### Modal Architecture (Delete Confirmation)

The app uses a **stateful modal pattern** rather than context/portal libraries:

- **State held in App**: `showDeleteConfirm` and `idToDelete`
- **Conditional rendering**: Modal appears only when both state values are set
- **Click-outside-to-close**: The overlay uses event delegation for dismiss
- **No external dependencies**: Pure React, no React-Modal, Radix, or Portal

```
┌──────────────────────────────────────────────────────────────┐
│  App state: { showDeleteConfirm: true, idToDelete: 123 }     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
          ┌─────────────────────┐
          │ DeleteConfirmModal  │ ◄─── Conditionally rendered
          │                     │     when showDeleteConfirm
          │  Overlay:           │     && idToDelete !== null
          │  - Click outside    │
          │    to cancel        │
          │  - Stop propagation │
          │    on box click     │
          └──────────┬──────────┘
                    │
                    ▼
          ┌─────────────────────┐
          │ TransactionList     │
          │  → onDelete() calls │
          │    onConfirmDelete │
          └──────────┬──────────┘
                    │
                    ▼
          ┌─────────────────────┐
          │ App handleSubmit()  │
          │  → sets modal state │
          └─────────────────────┘
```

### Component Types and Responsibilities

**Container Component (App):**

The App is the **single source of truth** and does all of the following:

- Holds **all application state** (10+ useState hooks):
  - `transactions`: Main data array
  - Form state: `description`, `amount`, `type`, `category`
  - Filter state: `filterType`, `filterCategory`
  - Modal state: `showDeleteConfirm`, `idToDelete`
- Manages **derived computations** (totals, balance)
- Orchestrates **modal lifecycle** for delete confirmations
- Passes data and callbacks down to child components
- Re-renders all children when any state changes

**Presentational Components:**

- **SummaryCards**: Receives `transactions`, computes income/expenses/balance internally
- **TransactionForm**: 
  - Renders form inputs and filter selects
  - Calls `onAddTransaction` callback on submit
  - Includes embedded filter controls (unique pattern in this app)
- **TransactionList**:
  - Applies filtering logic using `filterType` and `filterCategory` props
  - Triggers delete via `onConfirmDelete` callback
  - Calls `onConfirmDeleteWithId` to prepare for deletion
- **DeleteConfirmModal** (conditional render):
  - Global overlay modal, rendered only when both conditions met
  - Uses event delegation for click-outside-to-close
  - Calls `onConfirm` with delete function that filters transactions

### State Management Pattern

**Centralized State:**

- All state lives in the root `App` component
- Child components receive data via props (unidirectional data flow)
- No prop drilling beyond one level

**Filter State Architecture:**

**Clarification**: The App *owns* filter state, but `TransactionForm` actually contains the filter select controls. This is an interesting design choice:

```
App ─┬─> owns: filterType, filterCategory
     │
     └─> TransactionForm ─┬─> renders filter <select> elements
                          └─> calls setFilterType/setFilterCategory
```

This is essentially **form state embedded in the form component**, which is a valid pattern for tightly coupled UI elements.

**Lifted State with Callbacks:**

```
App ─┬─> state: transactions, form fields, filters, modal state
     │
     └─> TransactionForm receives: { description, setDescription, ... }
```

**Derived State:**

- Computed values are derived fresh on each render
- No useMemo/useCallback used (acceptable for small datasets)

### Data Flow

1. **Adding a Transaction**:
   - User fills form and submits
   - `TransactionForm.handleSubmit` validates required fields
   - Calls `onAddTransaction` callback with new transaction
   - `App` calls `setTransactions([...transactions, transaction])`
   - All components re-render with updated data

2. **Filtering**:
   - User selects filter options in `TransactionForm`
   - `TransactionForm` calls `setFilterType`/`setFilterCategory`
   - `App` updates filter state
   - `TransactionList` applies filters using chained `.filter()` calls

3. **Deleting a Transaction**:
   - User clicks "Delete" button in `TransactionList`
   - `handleDelete` calls both `onConfirmDelete` and `onConfirmDeleteWithId`
   - `App` sets modal state: `showDeleteConfirm=true`, `idToDelete=XXX`
   - `DeleteConfirmModal` renders as overlay
   - User confirms → `App` filters transactions and resets modal state

4. **Modal Flow**:

```
TransactionList
    ↓ onDelete()
onConfirmDelete(id)
    ↓ App state update
showDeleteConfirm = true, idToDelete = id
    ↓ Conditional render
DeleteConfirmModal
    ↓ User clicks "Delete"
onConfirm() → setTransactions(filter(...))
    ↓
showDeleteConfirm = false, idToDelete = null
```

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
| `src/TransactionForm.jsx` | Form for adding transactions + filter controls |
| `src/TransactionList.jsx` | Transaction table with filtering                |
| `src/DeleteConfirmModal`  | Conditional overlay modal component             |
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
2. **Single global modal** - Uses conditional rendering for delete confirmation, no external modal library
3. **Filter controls in TransactionForm** - Unique pattern where filter selects live in the form component
4. **Inline styles/data** - Categories and sample transactions are hardcoded
5. **Vite** - Fast HMR, uses ES modules natively
6. **Component naming convention**: PascalCase for components (SummaryCards, TransactionForm)
7. **File organization**: Components live in `src/` directory; imports use `.jsx` extension
8. **Two-delete callbacks** - `onConfirmDelete` (prepare modal) and `onConfirmDeleteWithId` (set id)

## Component Patterns

### TransactionForm Pattern

- **Embedded filter controls**: Uniquely, the form component contains filter select elements
- **Lifted state with callbacks**: Parent owns form state, child receives setters as props
- **Reusable form template**: Can be adapted for different transaction types
- **Single responsibility**: Only handles form input and submission

### TransactionList Pattern

- **Filter logic in presentation layer**: Filtering is part of how data is displayed
- **Two-delete callback pattern**:
  - `onConfirmDelete`: Called with id to prepare modal state
  - `onConfirmDeleteWithId`: Called again to set the specific id
- **Chained filtering**: Multiple filters applied sequentially with early return
