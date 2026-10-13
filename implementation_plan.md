# FlowOps — Full-Stack B2B SaaS Implementation Plan

A production-quality AI-ready B2B SaaS business operations and workflow management platform built with **React + TypeScript + Tailwind CSS** frontend and **Java Spring Boot** backend, powered by **Supabase PostgreSQL** and **Supabase Auth + Google Sign-In**.

---

## User Review Required

> [!IMPORTANT]
> **Technology Stack Confirmation**: The plan uses React/TypeScript/Tailwind (frontend), Java/Spring Boot/Maven (backend), Supabase PostgreSQL (database), and Supabase Auth + Google Sign-In (authentication). No Next.js, Prisma, Auth.js, Node.js, or Express.
>
> **This is a very large project.** The full implementation will span many files across frontend and backend. The plan below is structured in phases to ensure incremental, testable progress.

> [!WARNING]
> **Supabase Credentials Required**: You will need to provide Supabase project URL, anon key, and service role key before the backend can connect to your database. I will create `.env.example` files so you know exactly what's needed.

---

## Open Questions

1. **Google OAuth Client ID**: Do you already have a Google Cloud project with OAuth credentials configured in Supabase, or should I document the setup steps?
2. **Supabase Project**: Do you have an existing Supabase project, or will you create one? I'll provide the SQL migration scripts to run in the Supabase SQL editor.
3. **Backend Deployment Target**: The plan makes the Spring Boot backend deployable as a standalone JAR. Do you have a specific hosting target in mind (Railway, Render, AWS, etc.)?
4. **Design Files**: You mentioned "supplied Visily design" and "additional specification documents" — I don't see any attached files/images. Should I proceed with a professional B2B SaaS design matching your textual requirements, or do you have design files to share?

---

## Architecture Overview

```mermaid
graph TD
    A["React Frontend<br/>(Vite + TypeScript + Tailwind)"] -->|REST API calls| B["Java Spring Boot Backend<br/>(Maven)"]
    A -->|Auth| C["Supabase Auth<br/>(Google Sign-In)"]
    B -->|JDBC| D["Supabase PostgreSQL"]
    B -->|Verify JWT| C
    C -->|Store users| D
```

### Key Architectural Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend bundler | Vite | Fast dev server, native TypeScript support |
| CSS framework | Tailwind CSS v3 | Utility-first, consistent with requirement |
| State management | React Context + custom hooks | Sufficient for this scale, no Redux overhead |
| Charting library | Recharts | React-native, lightweight, good for dashboards |
| Icons | Lucide React | Clean, consistent icon set for SaaS |
| HTTP client | Axios | Interceptors for auth tokens, error handling |
| Backend ORM | Spring Data JPA (Hibernate) | Standard for Spring Boot + PostgreSQL |
| Auth verification | Supabase JWT verification in Spring Security | Backend independently validates tokens |
| Database migrations | SQL scripts (Supabase SQL editor) | Direct control, no extra tooling needed |

---

## Phase 1: Project Scaffolding & Database Schema

### Frontend Scaffolding

#### [NEW] `frontend/` — Vite React TypeScript project
- Initialize with `npx -y create-vite@latest ./ --template react-ts`
- Install dependencies: `tailwindcss`, `postcss`, `autoprefixer`, `react-router-dom`, `axios`, `recharts`, `lucide-react`, `@supabase/supabase-js`
- Configure Tailwind CSS
- Set up project structure

#### [NEW] `frontend/.env.example`
```
VITE_API_URL=http://localhost:8080/api
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### Backend Scaffolding

#### [NEW] `backend/` — Spring Boot Maven project
- Generate with Spring Initializr dependencies: Spring Web, Spring Security, Spring Data JPA, PostgreSQL Driver, Validation, Lombok
- Configure application properties
- Set up package structure

#### [NEW] `backend/.env.example`
```
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
DATABASE_URL=
JWT_SECRET=
```

---

### Database Schema

#### [NEW] `database/migrations/V1__initial_schema.sql`

```mermaid
erDiagram
    organizations {
        uuid id PK
        string name
        string slug
        jsonb settings
        timestamp created_at
        timestamp updated_at
    }
    
    users {
        uuid id PK
        uuid org_id FK
        string email
        string full_name
        string avatar_url
        string role "ADMIN|MANAGER|EMPLOYEE"
        uuid department_id FK
        string phone
        string status "ACTIVE|INACTIVE"
        timestamp created_at
        timestamp updated_at
    }
    
    departments {
        uuid id PK
        uuid org_id FK
        string name
        string description
        uuid head_id FK
        timestamp created_at
        timestamp updated_at
    }
    
    projects {
        uuid id PK
        uuid org_id FK
        string name
        string description
        string status "PLANNING|IN_PROGRESS|ON_HOLD|COMPLETED|CANCELLED"
        date start_date
        date end_date
        uuid manager_id FK
        int progress
        timestamp created_at
        timestamp updated_at
    }
    
    project_members {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        string role_in_project
        timestamp joined_at
    }
    
    tasks {
        uuid id PK
        uuid org_id FK
        uuid project_id FK
        string title
        text description
        string status "TODO|IN_PROGRESS|IN_REVIEW|COMPLETED"
        string priority "LOW|MEDIUM|HIGH|CRITICAL"
        uuid assignee_id FK
        uuid created_by FK
        date due_date
        timestamp created_at
        timestamp updated_at
    }
    
    comments {
        uuid id PK
        uuid task_id FK
        uuid user_id FK
        text content
        timestamp created_at
    }
    
    attachments {
        uuid id PK
        uuid task_id FK
        uuid uploaded_by FK
        string file_name
        string file_url
        bigint file_size
        timestamp created_at
    }
    
    notifications {
        uuid id PK
        uuid user_id FK
        uuid org_id FK
        string type
        string title
        text message
        jsonb metadata
        boolean is_read
        timestamp created_at
    }
    
    activity_logs {
        uuid id PK
        uuid org_id FK
        uuid user_id FK
        string entity_type
        uuid entity_id
        string action
        jsonb details
        timestamp created_at
    }
    
    leave_requests {
        uuid id PK
        uuid org_id FK
        uuid user_id FK
        uuid approver_id FK
        string leave_type "VACATION|SICK|PERSONAL|OTHER"
        date start_date
        date end_date
        text reason
        string status "PENDING|APPROVED|REJECTED"
        text reviewer_notes
        timestamp created_at
        timestamp updated_at
    }
    
    approval_requests {
        uuid id PK
        uuid org_id FK
        uuid requester_id FK
        uuid approver_id FK
        string type
        string status "PENDING|APPROVED|REJECTED"
        jsonb data
        text notes
        timestamp created_at
        timestamp updated_at
    }
    
    organizations ||--o{ users : "has"
    organizations ||--o{ departments : "has"
    organizations ||--o{ projects : "has"
    departments ||--o{ users : "belongs to"
    departments ||--o| users : "headed by"
    projects ||--o{ project_members : "has"
    projects ||--o{ tasks : "has"
    users ||--o{ project_members : "member of"
    users ||--o{ tasks : "assigned to"
    users ||--o{ tasks : "created by"
    tasks ||--o{ comments : "has"
    tasks ||--o{ attachments : "has"
    users ||--o{ notifications : "receives"
    users ||--o{ activity_logs : "performs"
    users ||--o{ leave_requests : "submits"
    users ||--o{ approval_requests : "requests/approves"
```

**Key schema notes:**
- Every major table has `org_id` for multi-tenant data isolation
- UUIDs as primary keys (compatible with Supabase `auth.users` UUIDs)
- `users` table links to Supabase `auth.users` via matching UUID
- Proper indexes on foreign keys and frequently-queried columns
- Timestamps for audit trail

---

## Phase 2: Backend Implementation

### Spring Boot Package Structure

```
backend/src/main/java/com/flowops/
├── FlowOpsApplication.java
├── config/
│   ├── CorsConfig.java
│   ├── SecurityConfig.java
│   └── SupabaseConfig.java
├── security/
│   ├── JwtAuthenticationFilter.java
│   ├── JwtTokenProvider.java
│   └── UserPrincipal.java
├── controller/
│   ├── AuthController.java
│   ├── UserController.java
│   ├── DepartmentController.java
│   ├── ProjectController.java
│   ├── TaskController.java
│   ├── NotificationController.java
│   ├── AnalyticsController.java
│   ├── LeaveRequestController.java
│   ├── ApprovalController.java
│   └── ProfileController.java
├── service/
│   ├── AuthService.java
│   ├── UserService.java
│   ├── DepartmentService.java
│   ├── ProjectService.java
│   ├── TaskService.java
│   ├── NotificationService.java
│   ├── AnalyticsService.java
│   ├── LeaveRequestService.java
│   ├── ApprovalService.java
│   ├── ProfileService.java
│   └── ActivityLogService.java
├── repository/
│   ├── UserRepository.java
│   ├── DepartmentRepository.java
│   ├── ProjectRepository.java
│   ├── ProjectMemberRepository.java
│   ├── TaskRepository.java
│   ├── CommentRepository.java
│   ├── AttachmentRepository.java
│   ├── NotificationRepository.java
│   ├── ActivityLogRepository.java
│   ├── LeaveRequestRepository.java
│   └── ApprovalRequestRepository.java
├── entity/
│   ├── Organization.java
│   ├── User.java
│   ├── Department.java
│   ├── Project.java
│   ├── ProjectMember.java
│   ├── Task.java
│   ├── Comment.java
│   ├── Attachment.java
│   ├── Notification.java
│   ├── ActivityLog.java
│   ├── LeaveRequest.java
│   └── ApprovalRequest.java
├── dto/
│   ├── request/ (CreateProjectRequest, CreateTaskRequest, etc.)
│   └── response/ (ProjectResponse, TaskResponse, DashboardResponse, etc.)
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── UnauthorizedException.java
│   └── BadRequestException.java
└── ai/ (reserved for future AI integrations)
    └── package-info.java
```

### REST API Endpoints

| Endpoint | Method | Description | Roles |
|----------|--------|-------------|-------|
| **Authentication** |||
| `POST /api/auth/login` | POST | Validate Supabase token, sync user | All |
| `GET /api/auth/me` | GET | Get current user profile | All |
| `POST /api/auth/logout` | POST | Invalidate session | All |
| **Users** |||
| `GET /api/users` | GET | List org users (paginated) | ADMIN, MANAGER |
| `GET /api/users/{id}` | GET | Get user details | ADMIN, MANAGER |
| `POST /api/users` | POST | Create/invite user | ADMIN |
| `PUT /api/users/{id}` | PUT | Update user | ADMIN |
| `DELETE /api/users/{id}` | DELETE | Deactivate user | ADMIN |
| **Departments** |||
| `GET /api/departments` | GET | List departments | All |
| `GET /api/departments/{id}` | GET | Get department details | All |
| `POST /api/departments` | POST | Create department | ADMIN |
| `PUT /api/departments/{id}` | PUT | Update department | ADMIN |
| `DELETE /api/departments/{id}` | DELETE | Delete department | ADMIN |
| **Projects** |||
| `GET /api/projects` | GET | List projects (filtered by role) | All |
| `GET /api/projects/{id}` | GET | Get project details | All (if member) |
| `POST /api/projects` | POST | Create project | ADMIN, MANAGER |
| `PUT /api/projects/{id}` | PUT | Update project | ADMIN, MANAGER |
| `DELETE /api/projects/{id}` | DELETE | Delete project | ADMIN |
| `POST /api/projects/{id}/members` | POST | Add member | ADMIN, MANAGER |
| `DELETE /api/projects/{id}/members/{userId}` | DELETE | Remove member | ADMIN, MANAGER |
| **Tasks** |||
| `GET /api/tasks` | GET | List tasks (filtered) | All |
| `GET /api/tasks/{id}` | GET | Get task details | All (if assignee/manager) |
| `POST /api/tasks` | POST | Create task | ADMIN, MANAGER |
| `PUT /api/tasks/{id}` | PUT | Update task | ADMIN, MANAGER |
| `PATCH /api/tasks/{id}/status` | PATCH | Update task status | All (if assignee) |
| `DELETE /api/tasks/{id}` | DELETE | Delete task | ADMIN, MANAGER |
| `POST /api/tasks/{id}/comments` | POST | Add comment | All |
| `GET /api/tasks/{id}/comments` | GET | Get comments | All |
| `POST /api/tasks/{id}/attachments` | POST | Upload attachment | All |
| **Notifications** |||
| `GET /api/notifications` | GET | Get user notifications | All |
| `PATCH /api/notifications/{id}/read` | PATCH | Mark as read | All |
| `PATCH /api/notifications/read-all` | PATCH | Mark all as read | All |
| **Analytics** |||
| `GET /api/analytics/dashboard` | GET | Dashboard metrics (role-based) | All |
| `GET /api/analytics/projects` | GET | Project analytics | ADMIN, MANAGER |
| `GET /api/analytics/tasks` | GET | Task analytics | ADMIN, MANAGER |
| `GET /api/analytics/employees` | GET | Employee productivity | ADMIN |
| **Leave Requests** |||
| `GET /api/leave` | GET | List leave requests | All |
| `POST /api/leave` | POST | Submit leave request | EMPLOYEE |
| `PATCH /api/leave/{id}/approve` | PATCH | Approve leave | MANAGER, ADMIN |
| `PATCH /api/leave/{id}/reject` | PATCH | Reject leave | MANAGER, ADMIN |
| **Approvals** |||
| `GET /api/approvals` | GET | List approvals | MANAGER, ADMIN |
| `PATCH /api/approvals/{id}/approve` | PATCH | Approve | MANAGER, ADMIN |
| `PATCH /api/approvals/{id}/reject` | PATCH | Reject | MANAGER, ADMIN |
| **Profile** |||
| `GET /api/profile` | GET | Get profile | All |
| `PUT /api/profile` | PUT | Update profile | All |
| `PUT /api/profile/password` | PUT | Change password | All |
| **Activity** |||
| `GET /api/activity` | GET | Get activity logs | All |
| `GET /api/activity/entity/{type}/{id}` | GET | Entity-specific activity | All |
| **Settings** |||
| `GET /api/settings` | GET | Get user settings | All |
| `PUT /api/settings` | PUT | Update settings | All |

### Security Implementation

1. **JWT Filter**: Every request (except `/api/auth/login`) passes through `JwtAuthenticationFilter` which:
   - Extracts the Supabase JWT from `Authorization: Bearer <token>` header
   - Verifies the JWT signature using the Supabase JWT secret
   - Extracts user ID and loads user + role from the database
   - Sets the Spring Security context

2. **Role-based Authorization**: Method-level `@PreAuthorize` annotations enforce role checks:
   ```java
   @PreAuthorize("hasRole('ADMIN')")
   public ResponseEntity<UserResponse> createUser(...) { ... }
   ```

3. **Org-level Isolation**: Service layer always filters by `orgId` from the authenticated user's context.

---

## Phase 3: Frontend Implementation

### Frontend Structure

```
frontend/src/
├── main.tsx
├── App.tsx
├── index.css                    (Tailwind + global styles)
├── vite-env.d.ts
├── assets/
│   └── logo.svg
├── components/
│   ├── ui/                      (Reusable primitives)
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Modal.tsx
│   │   ├── Drawer.tsx
│   │   ├── Table.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Spinner.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   ├── Pagination.tsx
│   │   ├── SearchInput.tsx
│   │   ├── Dropdown.tsx
│   │   └── Tooltip.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx        (Sidebar + Header + Content)
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── MobileSidebar.tsx
│   ├── dashboard/
│   │   ├── StatsCard.tsx
│   │   ├── ProjectProgressChart.tsx
│   │   ├── TaskCompletionChart.tsx
│   │   └── RecentActivity.tsx
│   ├── notifications/
│   │   ├── NotificationBell.tsx
│   │   └── NotificationDropdown.tsx
│   ├── projects/
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectForm.tsx
│   │   └── ProjectMemberList.tsx
│   ├── tasks/
│   │   ├── TaskCard.tsx
│   │   ├── TaskForm.tsx
│   │   ├── TaskDetailsDrawer.tsx
│   │   ├── TaskComments.tsx
│   │   └── TaskAttachments.tsx
│   ├── employees/
│   │   ├── EmployeeForm.tsx
│   │   └── EmployeeTable.tsx
│   ├── departments/
│   │   ├── DepartmentForm.tsx
│   │   └── DepartmentCard.tsx
│   ├── activity/
│   │   └── ActivityTimeline.tsx (Reusable component)
│   ├── leave/
│   │   ├── LeaveRequestForm.tsx
│   │   └── LeaveRequestTable.tsx
│   └── theme/
│       └── ThemeToggle.tsx
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   └── ForgotPasswordPage.tsx
│   ├── dashboard/
│   │   └── DashboardPage.tsx    (Role-aware)
│   ├── employees/
│   │   └── EmployeesPage.tsx
│   ├── departments/
│   │   └── DepartmentsPage.tsx
│   ├── projects/
│   │   ├── ProjectsPage.tsx
│   │   └── ProjectDetailsPage.tsx
│   ├── tasks/
│   │   └── TasksPage.tsx
│   ├── analytics/
│   │   └── AnalyticsPage.tsx
│   ├── leave/
│   │   └── LeavePage.tsx
│   ├── approvals/
│   │   └── ApprovalsPage.tsx
│   ├── profile/
│   │   └── ProfilePage.tsx
│   ├── settings/
│   │   └── SettingsPage.tsx
│   └── NotFoundPage.tsx
├── layouts/
│   └── AuthLayout.tsx           (Login/signup wrapper)
├── routes/
│   ├── AppRoutes.tsx
│   ├── ProtectedRoute.tsx
│   └── RoleRoute.tsx            (Role-based route guard)
├── services/
│   ├── api.ts                   (Axios instance + interceptors)
│   ├── authService.ts
│   ├── userService.ts
│   ├── departmentService.ts
│   ├── projectService.ts
│   ├── taskService.ts
│   ├── notificationService.ts
│   ├── analyticsService.ts
│   ├── leaveService.ts
│   ├── approvalService.ts
│   ├── profileService.ts
│   └── activityService.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useTheme.ts
│   ├── usePagination.ts
│   ├── useDebounce.ts
│   └── useNotifications.ts
├── context/
│   ├── AuthContext.tsx
│   ├── ThemeContext.tsx
│   └── NotificationContext.tsx
├── types/
│   ├── auth.ts
│   ├── user.ts
│   ├── department.ts
│   ├── project.ts
│   ├── task.ts
│   ├── notification.ts
│   ├── analytics.ts
│   ├── leave.ts
│   ├── approval.ts
│   └── common.ts
└── utils/
    ├── constants.ts
    ├── formatters.ts
    ├── validators.ts
    └── helpers.ts
```

### Pages Summary (All Required Screens)

| # | Page | Route | Roles |
|---|------|-------|-------|
| 1 | Login | `/login` | Public |
| 2 | Sign Up | `/signup` | Public |
| 3 | Forgot Password | `/forgot-password` | Public |
| 4 | Dashboard | `/` | All (role-aware) |
| 5 | Employees | `/employees` | ADMIN |
| 6 | Departments | `/departments` | ADMIN |
| 7 | Projects | `/projects` | All |
| 8 | Project Details | `/projects/:id` | All (if member) |
| 9 | Tasks | `/tasks` | All |
| 10 | Analytics | `/analytics` | ADMIN, MANAGER |
| 11 | Leave Requests | `/leave` | All |
| 12 | Approvals | `/approvals` | MANAGER, ADMIN |
| 13 | Profile | `/profile` | All |
| 14 | Settings | `/settings` | All |
| 15 | 404 Not Found | `*` | All |

### Dark Mode Strategy

- Theme stored in `ThemeContext` and `localStorage`
- Toggle in Header component
- Tailwind `darkMode: 'class'` — add/remove `dark` class on `<html>`
- All components use `dark:` variant classes
- Consistent dark palette: slate-900 backgrounds, slate-800 cards, slate-700 borders

### Responsive Strategy

- Sidebar collapses to hamburger menu on mobile (`md:` breakpoint)
- Tables become card lists on small screens
- Dashboard grid adapts: 4 cols → 2 cols → 1 col
- Modals become full-screen on mobile
- Charts resize responsively

---

## Phase 4: Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant React as React Frontend
    participant Supabase as Supabase Auth
    participant Spring as Spring Boot API
    participant DB as PostgreSQL

    User->>React: Click "Sign in with Google"
    React->>Supabase: supabase.auth.signInWithOAuth({provider: 'google'})
    Supabase-->>User: Google OAuth flow
    User-->>Supabase: Authorize
    Supabase-->>React: Session (JWT + user info)
    React->>Spring: POST /api/auth/login (Bearer token)
    Spring->>Supabase: Verify JWT
    Spring->>DB: Upsert user record (sync from Supabase)
    Spring-->>React: User profile + role
    React->>React: Store in AuthContext, redirect to Dashboard
```

**Email/Password flow** follows the same pattern but uses `supabase.auth.signUp()` and `supabase.auth.signInWithPassword()`.

---

## Phase 5: Integration & Polish

1. **Connect all frontend pages to backend APIs** via the centralized `api.ts` service
2. **Implement loading/empty/error states** on every data page
3. **Dark mode testing** across all pages
4. **Responsive testing** at all breakpoints
5. **Form validation** with inline error messages
6. **Notification creation** on backend events (task assignment, project update, etc.)
7. **Activity log creation** on all CRUD operations

---

## Verification Plan

### Automated Tests
```bash
# Backend
cd backend && mvn test

# Frontend build verification
cd frontend && npm run build
```

### Manual Verification Checklist

- [ ] Login with Google Sign-In works
- [ ] Login with email/password works
- [ ] Logout clears session
- [ ] Protected routes redirect to login
- [ ] Admin can manage employees (CRUD)
- [ ] Admin can manage departments (CRUD)
- [ ] Manager can create/manage projects
- [ ] Manager can create/assign tasks
- [ ] Manager can approve/reject leave requests
- [ ] Employee can view assigned tasks
- [ ] Employee can update task status
- [ ] Employee can submit leave requests
- [ ] Notifications appear on relevant actions
- [ ] Mark all as read works
- [ ] Analytics charts show real data
- [ ] Dark mode works on all pages
- [ ] Mobile responsive on all pages
- [ ] Profile update works
- [ ] Settings update works
- [ ] 404 page shows for invalid routes
- [ ] API errors show user-friendly messages
- [ ] No console errors in production build

---

## Estimated File Count

| Area | Files | Notes |
|------|-------|-------|
| Database migrations | ~3 | Schema + seed + indexes |
| Backend Java | ~50 | Controllers, services, repos, entities, DTOs, security, config |
| Frontend TypeScript/React | ~70 | Pages, components, services, hooks, contexts, types, utils |
| Config files | ~10 | package.json, pom.xml, tailwind config, vite config, env files |
| **Total** | **~133** | |

---

## Implementation Order

1. **Phase 1** — Scaffold both projects, create database schema SQL
2. **Phase 2** — Build backend: entities → repositories → services → controllers → security
3. **Phase 3** — Build frontend: design system → layout → auth → pages → components
4. **Phase 4** — Wire frontend to backend, implement auth flow end-to-end
5. **Phase 5** — Polish: dark mode, responsiveness, loading states, error handling, notifications
6. **Verification** — Build both projects, fix all errors, run through checklist
