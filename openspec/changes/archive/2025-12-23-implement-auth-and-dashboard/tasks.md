# Tasks: Implement Authentication and Dashboard

- [ ] **Configure Backend Authentication** <!-- id: backend-auth -->
  - Install `dj-rest-auth`, `django-allauth`, `djangorestframework-simplejwt`.
  - Update `settings.py` to include these apps and configure JWT settings.
  - Create a custom `User` model in `core/models.py` with a `role` field.
  - Run migrations.
  - Validation: `/api/auth/login/` endpoint is accessible via Postman/curl.

- [ ] **Implement Frontend Auth Logic** <!-- id: frontend-auth-logic -->
  - Create `src/lib/auth.ts` (or context) to handle login/logout actions.
  - Install `axios` or configure `fetch` wrapper for API calls.
  - Create a `useAuth` hook.
  - Validation: Can successfully call the login API from a test script/component.

- [ ] **Build Auth Pages** <!-- id: auth-pages -->
  - Create `src/app/(auth)/login/page.tsx`.
  - Create `src/app/(auth)/register/page.tsx`.
  - Style them using the design system (Vanilla CSS modules).
  - Validation: User can log in and is redirected to `/dashboard`.

- [ ] **Build Dashboard Layout** <!-- id: dashboard-layout -->
  - Create `src/app/(dashboard)/layout.tsx`.
  - Create `Sidebar` and `Header` components.
  - Create `src/app/(dashboard)/page.tsx` (Dashboard Home).
  - Validation: Logging in redirects to a dashboard page with a visible sidebar.

- [ ] **Protect Routes** <!-- id: protect-routes -->
  - Add Next.js Middleware (`middleware.ts`) to redirect unauthenticated users from `/dashboard` to `/login`.
  - Validation: Accessing `/dashboard` without logging in redirects to `/login`.
