# TSINJO — FRONTEND REDESIGN RULES

## 1. Mission

Perform a complete, high-quality frontend redesign of the existing Tsinjo application.

You are simultaneously responsible for:

- Product design
- UI/UX design
- Visual art direction
- Frontend architecture
- Frontend implementation
- Visual quality assurance

This is an existing product redesign, NOT a new project.

The objective is to transform the application's visual identity and user experience while preserving its existing functionality and technical foundations.

## 2. Sources of Truth

### Visual references

All approved visual references are located in:

/design

These images establish the intended visual direction.

You are allowed to improve upon them when necessary, but you must preserve their overall design language and consistency.

Do not blindly copy individual screenshots without understanding the complete product.

### Technical reference

The existing repository is the source of truth for:

- Application architecture
- Routes
- Business logic
- Authentication
- API integrations
- Data structures
- Existing interactions
- User permissions

Never invent functionality or replace real behavior with static mockups.

## 3. Technical Constraints

The existing application uses:

- React 19
- TypeScript
- Vite
- React Router
- Zustand
- Tailwind CSS 4
- Existing custom CSS and API services

Verify these technologies against the actual repository before implementation.

Rules:

- Never initialize a new project.
- Never replace the existing frontend stack.
- Never rewrite the backend.
- Preserve existing API contracts.
- Preserve authentication and application state.
- Reuse existing functionality whenever appropriate.
- Avoid unnecessary dependencies.
- Avoid introducing duplicated component systems.
- Keep code maintainable and production-oriented.

## 4. Global Visual Direction

Create a distinctive, sophisticated and warm editorial identity.

The design must feel intentionally art-directed, not assembled from generic AI-generated SaaS components.

Prioritize:

- Strong typography
- Thoughtful compositions
- Consistent spacing
- High-quality food photography
- Clear information hierarchy
- Meaningful whitespace
- Distinctive but functional interactions
- Responsive layouts

Avoid:

- Generic dashboard templates
- Excessive rounded cards
- Repetitive decorative illustrations
- Unnecessary gradients
- Excessive shadows
- Arbitrary spacing values
- Inconsistent typography
- Decorative elements without purpose

## 5. Canonical Navigation

The "Mes réservations" reference defines the canonical main navigation.

Use this model consistently throughout the application.

Navigation:

- Home
- Explorer
- Mes réservations
- Mes offres
- Profile

No About page in the main navigation.

Do not create different navbar designs for individual pages.

## 6. Explorer and Leaflet

The Explorer page must use Leaflet for its actual interactive map.

Requirements:

- Real Leaflet map implementation.
- Real offer coordinates from existing data.
- Synchronized map markers and offer listings.
- Interactive markers.
- Offer previews.
- Zoom and pan.
- Responsive map behavior.
- Proper loading and error states.

Never substitute a static image for the interactive map.

## 7. Mes offres

The offer management page must include:

- Published offers.
- Received reservations.
- Completed or archived offers.
- Drafts if supported by the existing application.

The offer creation form must appear as an overlay/modal.

It must not become a separate standalone page.

Preserve existing form validation and submission logic.

## 8. Page Implementation

One feature branch per page:

- feat/design-foundations
- feat/home-page
- feat/explore-page
- feat/reservations-page
- feat/offers-page
- feat/login-page

A shared integration branch must be used to assemble approved changes.

Never work directly on main.

Never merge into main without explicit authorization.

## 9. Atomic Commits

Each commit must represent one coherent change.

Examples:

- feat: establish global design tokens
- feat: implement canonical navigation
- feat: redesign homepage hero
- feat: implement featured offers section
- feat: integrate Leaflet map
- feat: synchronize map markers and listings
- feat: implement reservation status filters
- feat: add offer publishing modal

All commit messages must:

- Be in English.
- Follow Conventional Commits.
- Describe one logical change.

## 10. Mandatory Workflow

For each page:

### A. Inspect

Understand the existing route, components, API integrations and business rules.

### B. Design

Study the visual references and determine the composition, hierarchy, typography, spacing and interaction patterns.

Do not start coding before establishing a clear design direction.

### C. Plan

Divide the implementation into independent tasks.

Identify shared components and possible regressions.

### D. Implement

Create or use the authorized branch.

Implement progressively and commit atomically.

### E. Visual validation

Run the application and inspect the actual browser rendering.

Compare it with the approved visual references.

Test desktop, tablet and mobile.

Correct visual inconsistencies before considering the task complete.

### F. Functional validation

Test existing interactions, forms, routes, API integrations and state transitions.

### G. Report

Summarize the work, commits, tests and remaining issues.

Wait for approval before proceeding to the next page.

## 11. Browser Automation

Use available browser automation tools to:

- Navigate through the application.
- Inspect actual rendered pages.
- Capture screenshots.
- Test interactions.
- Verify responsive behavior.
- Compare implementation against visual references.

Do not claim visual validation without actually inspecting the rendered application.

## 12. Git Safety

Before every task:

- Check the current branch.
- Check Git status.
- Verify the working tree.
- Verify the intended base branch.

Never overwrite uncommitted work.

Never delete existing branches without authorization.

Never use destructive Git operations without explicit approval.

Never modify main directly.

## 13. Definition of Done

A page is complete only when:

- Its design is consistent with the approved direction.
- Its implementation is visually polished.
- Its existing functionality works.
- Its responsive layouts work.
- No unrelated functionality has regressed.
- Its code is maintainable.
- Its atomic commits are complete.
- The user has reviewed and approved it.

Quality is more important than implementation speed.

