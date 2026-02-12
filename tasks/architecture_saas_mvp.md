# Plan: Architecture SaaS PWA MVP (Archtect)

## 1. Project Goal
Create a premium, mobile-first SaaS PWA for Architecture Firms.
**Core Philosophy:** "Architecture is project, not product."
**Target:** Small/Medium firms (1-5 architects).
**Key USP:** Visual management, Phase-based control, Project-centric financials.

## 2. Architecture & Tech Stack
- **Frontend:** React (Vite), TypeScript
- **Styling:** Tailwind CSS v4 (Premium aesthetic, fluid typography)
- **UI Lib:** Shadcn/UI (Customized for "Boutique" feel)
- **State:** Zustand (Simple, effective for offline sync)
- **PWA:** `vite-plugin-pwa` (Cache strategies, Installability)
- **Backend/DB:** Supabase (Auth, Postgres, Realtime, Storage)
- **Icons:** Lucide React

## 3. Data Model (Core Entities)
- **Organizations:** The architectural firm (Tenant).
- **Profiles:** Architects, Partners, Clients (Users).
- **Projects:** Central entity. Links to Client.
- **ProjectPhases:** (Study, Legal, Executive, etc.). Status tracking.
- **Financials:** Revenue/Expense tracking per Project.
- **Timelines/Kanban:** Views derived from ProjectPhases.

## 4. Implementation Steps (Phased)

### Phase 1: Foundation & Design System (Current)
- [ ] Initialize Vite React Typescript project
- [ ] Setup Tailwind CSS v4 (Design Tokens: Colors, Typography)
- [ ] Configure PWA (Manifest, Service Worker)
- [ ] Setup Shadcn/UI & Lucide Icons
- [ ] Create Core Layout (Mobile-first Shell, Navigation)
- [ ] **Milestone:** "Hello World" with Premium Look & Installable App.

### Phase 2: Supabase & Auth
- [ ] Setup Supabase Client
- [ ] Implement Auth (Login/Signup with Org creation)
- [ ] Database Schema Setup (Organizations, Profiles)
- [ ] **Milestone:** User can login and see their organization dashboard.

### Phase 3: Project Management Core
- [ ] Database Schema (Projects, Phases)
- [ ] CRUD Projects (Create, List, Detail)
- [ ] Project Dashboard (Visual status, "Card" view)
- [ ] **Milestone:** Architect can register a project and see it visually.

### Phase 4: Phase Control & Kanban
- [ ] Phase Management Logic
- [ ] Kanban Board View
- [ ] Client "Read-only" Link basics
- [ ] **Milestone:** Move project card across phases.

### Phase 5: Financials & Dashboard
- [ ] Financial Schema (Receivables, Payables)
- [ ] Project Financial Summary Component
- [ ] Executive Dashboard (Aggregated stats)
- [ ] **Milestone:** "Is this project profitable?" question answered.

## 5. Design Guidelines (Aesthetic)
- **Vibe:** Minimalist, Sophisticated, "Architectural".
- **Colors:** Slate/Zinc base, Subdued Accents (Gold/Bronze or Muted Blue). NO generic Bootstrap colors.
- **Typography:** Inter or specialized font (e.g., Outfit) for headings.
- **Micro-interactions:** Smooth transitions between states.

## 6. Current Session Focus
- Initialize Project.
- Setup Design System & PWA.
- Create initial "Wow" Landing/Login screen to validate aesthetic.
