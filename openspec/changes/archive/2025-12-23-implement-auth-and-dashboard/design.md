# Design: Authentication and Dashboard

## Architecture

### Backend (Django)
- **Model**: Custom `User` model (inheriting from `AbstractUser`) with a `role` field.
- **Authentication**: `dj-rest-auth` for API endpoints (`/login/`, `/logout/`, `/password/reset/`).
- **Registration**: `django-allauth` for registration logic.
- **Token**: `Simple JWT` for generating and verifying tokens.

### Frontend (Next.js)
- **Auth Context**: A React Context (`AuthProvider`) to store the user state and token.
- **Middleware**: Next.js Middleware to protect `/dashboard/*` routes.
- **Layout**:
  - `(auth)/layout.tsx`: Simple layout for Login/Register.
  - `(dashboard)/layout.tsx`: Sidebar + Header layout for the main app.

## UI/UX Design
- **Login Page**: Clean, centered card with Email/Password fields. "Forgot Password" link.
- **Dashboard**:
  - **Sidebar**: Navigation links (Home, Appointments, Patients, Settings). Collapsible on mobile.
  - **Header**: User avatar, notification bell, breadcrumbs.
  - **Main Content**: Area for page-specific content.

## Data Flow
1.  **Login**: User submits credentials -> Backend verifies -> Returns Access + Refresh Tokens.
2.  **Storage**: Frontend stores Access Token in memory/cookie (httpOnly preferred for security, but local storage is easier for MVP. We'll use cookies for better security).
3.  **Access**: Middleware checks for token presence. API calls include `Authorization: Bearer <token>`.
