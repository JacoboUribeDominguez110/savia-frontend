# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Type checking and build (runs tsc -b first)
npm run build

# Lint code with ESLint
npm run lint

# Preview production build
npm run preview
```

## Architecture Overview

This is a personal finance application built with React + TypeScript + Vite. The app uses a single-page application architecture with tab-based navigation.

### Tech Stack
- **Frontend**: React 19.1.1 with TypeScript
- **Build Tool**: Vite 7.1.2
- **Styling**: Tailwind CSS 4.1.12 with custom design system
- **Icons**: Lucide React
- **Node Version**: 22.18.0 (specified in engines)

### Project Structure
- `src/App.tsx` - Main application component with all business logic
- `src/main.tsx` - React application entry point
- `src/index.css` - Global styles and Tailwind imports
- Single component architecture (all UI in App.tsx)

### Application State
The app uses simple React state management with `useState` for:
- `activeTab` - Controls which section is displayed (dashboard/transactions/budget)

### Navigation Tabs
Three main sections:
1. **Dashboard** - Financial overview with stats cards and quick actions
2. **Transacciones** - Transaction management (placeholder)  
3. **Presupuesto** - Budget management (placeholder)

### Design System
Custom Tailwind configuration with semantic color tokens:
- **Primary colors**: Green palette (#22c55e base) for main actions and branding
- **Secondary colors**: Slate palette (#64748b base) for text and neutral elements  
- **Accent colors**: Purple palette (#d946ef base) for highlights
- **Semantic colors**: success, warning, error, info

### Component Patterns
- Tab navigation with conditional rendering based on `activeTab`
- Stats cards with icon, title, value, and trend indicator
- Consistent hover states and transitions
- Responsive grid layouts (mobile-first with `md:` breakpoints)

### Current Implementation Status
- Dashboard is fully implemented with mock data
- Transaction and Budget sections show placeholder content
- All styling and layout structure is complete
- No backend integration yet (uses static data)

## Key Files to Understand

- `tailwind.config.ts` - Custom color system and theme extensions
- `src/App.tsx:75-147` - Dashboard implementation with stats and quick actions
- `src/App.tsx:17-19` - App branding and title
- `src/App.tsx:32-67` - Tab navigation implementation