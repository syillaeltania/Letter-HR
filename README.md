# HR Letter Management Frontend

Vue 3 enterprise frontend for the HR Letter Management System.

## Stack

- Vue 3, Vite, TypeScript, Composition API
- Vue Router, Pinia, Axios
- Tailwind CSS, VueUse-ready architecture
- Vee Validate/Yup dependencies for production form validation
- Chart.js for dashboard analytics

## Project Structure

```text
src
  assets        global styles and static assets
  layouts       auth and application shells
  router        route map, navigation guards, route meta typing
  stores        auth, user, category, template, letter, approval, archive, and audit state modules
  services      Axios instance, token service, and API services per backend module
  views         major pages grouped by feature
  components    layout, UI, form, and letter components
  composables   reusable feature logic
  utils         formatting and RBAC helpers
  types         shared TypeScript domain types
```

## Component Architecture

- Layout components: `AppSidebar`, `AppTopbar`, `AppBreadcrumb`, `NotificationPanel`.
- UI primitives: `DataTable`, `StatusBadge`, `ConfirmationDialog`.
- Form components: `DynamicForm`, `RichTextEditor`, `FileUploader`.
- Domain components: `LetterPreview`.
- Pages compose stores, services, and reusable components without embedding API details.

## Run

```bash
cp .env.example .env
npm install
npm run dev
```

The local frontend runs on `http://localhost:5173` and calls the backend through `VITE_API_URL=http://localhost:3000/api`.

## Build

```bash
npm run build
```

## Docker

```bash
cp .env.example .env
docker compose up --build
```

## API Integration Strategy

- `src/services/api.ts` owns the Axios instance.
- Request interceptor attaches the JWT access token.
- Response interceptor refreshes the token once on `401`.
- Module services map backend modules to typed frontend methods:
  `auth.service.ts`, `user.service.ts`, `category.service.ts`, `template.service.ts`,
  `letter.service.ts`, `approval.service.ts`, `archive.service.ts`, `audit.service.ts`,
  and `health.service.ts`.
- Stores call services and keep page components focused on UI state.
- Dashboard calls `GET /health` through `health.service.ts` to validate backend connectivity.

## State Management Architecture

- `authStore`: current user, JWT session, login, logout.
- `userStore`: user list and create/edit workflow.
- `categoryStore`: category listing and maintenance.
- `templateStore`: template CRUD, versioning, DOCX upload refresh.
- `letterStore`: letter list, draft creation, preview/document actions.
- `approvalStore`: pending approvals and decision actions.
- `archiveStore`: archive search and filters.
- `auditStore`: audit timeline data.

## Authentication Flow

1. User logs in through `/login`.
2. Tokens are stored in `localStorage` when Remember Me is checked, otherwise `sessionStorage`.
3. Route guard blocks private pages without an access token.
4. On logout, backend logout is called and both token stores are cleared.

## RBAC

Route permissions live in `src/utils/rbac.ts`. The router checks `route.meta.roles` before navigation, and the sidebar renders only pages allowed for the current role.

## UI Wireframe Recommendations

- Dashboard: KPI row, charts below, recent activity timeline at the bottom.
- Management pages: data table on the left/full width, edit/create panel on the right for desktop and stacked on mobile.
- Letter creation: setup and dynamic form on the left, live letter preview on the right.
- Approval workflow: pending list with a persistent review panel for decision actions.
- Archive: filter bar above results, document actions grouped at row level.
