# CRM Expansion Plan - Partners, Club, Visits, Referrals

## Overview
Expand the CRM capabilities of the Archtect SaaS to manage Partners (Stores/Suppliers), Benefit Clubs, Visits, and Referrals. This includes restructuring the navigation to separate Team and Clients, and adding new modules for these features.

## Project Type
**WEB** (React + Supabase)

## Success Criteria
1.  **Navigation**: "Equipe" and "Clientes" are separate menu items.
2.  **Partners**: Can create, edit, list Partners.
3.  **Benefit Club**: Can create Clubs. Can tag a Partner as belonging to a Club.
4.  **Club Members**: Can manage members of the club.
5.  **Visits**: Can register visits and manage Visit Packages.
6.  **Referrals**: Can register referrals linked to Partners/Clubs.
7.  **Agenda**: Visual calendar showing visits and appointments.

## Tech Stack
-   **Frontend**: React, Tailwind CSS, Lucide React, Radix UI.
-   **Backend**: Supabase (PostgreSQL, RLS).
-   **State Management**: Zustand (existing pattern).

## Database Schema (Proposed)

### New Tables
1.  `partners`
    -   `id`, `organization_id`, `name`, `category`, `contact_info`, `benefit_club_id` (FK)
2.  `benefit_clubs`
    -   `id`, `organization_id`, `name`, `description`
3.  `club_members`
    -   `id`, `organization_id`, `name`, `benefit_club_id` (FK), `role` (e.g. Architect, Associate)
4.  `visit_packages`
    -   `id`, `organization_id`, `partner_id` (FK), `total_visits`, `remaining`, `expires_at`
5.  `visits`
    -   `id`, `organization_id`, `partner_id` (FK), `date`, `notes`, `package_id` (FK, nullable)
6.  `referrals`
    -   `id`, `organization_id`, `partner_id` (FK, nullable), `benefit_club_id` (FK, nullable), `client_name`, `project_id` (FK, nullable), `status`, `commission_value`
7.  `appointments`
    -   `id`, `organization_id`, `title`, `start_time`, `end_time`, `related_type` (visit, meeting), `related_id`

## Task Breakdown

### Phase 1: Database & Backend
- [ ] **Create Migration**: `005_crm_expansion.sql` defining all new tables and RLS policies.
- [ ] **Apply Migration**: Execute SQL.
- [ ] **Generate Types**: Update `database.ts`.

### Phase 2: Application Structure
- [ ] **Update Navigation**: Modify `NAV_ITEMS` in `constants.ts` to include new routes.
- [ ] **Update Router**: Add routes in `App.tsx`.

### Phase 3: Feature Implementation
- [ ] **Partners Module**: List, Create, Edit. Implement "Tag" for Benefit Club.
- [ ] **Benefit Club Module**: List, Create.
- [ ] **Club Members Module**: List, Create.
- [ ] **Visits & Packages**: UI to manage visit packages and log visits.
- [ ] **Referrals**: UI to track referrals.
- [ ] **Agenda**: Calendar view implementation using `react-day-picker` or custom grid.

### Phase 4: Verification
- [ ] **Lint Check**: Ensure no errors.
- [ ] **Manual Test**: Click through all new menus and create dummy data.
