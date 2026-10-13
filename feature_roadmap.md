# FlowOps Feature Roadmap

We are going to build out the 5 core features of FlowOps. To ensure everything integrates perfectly, we will tackle them in this order:

## Phase 1: Interactive Kanban Boards (Project & Task Management)
**Goal:** Allow users to manage tasks visually.
*   **Backend:** Add status enums (`TODO`, `IN_PROGRESS`, `REVIEW`, `DONE`) to the `Task` entity. Update APIs to allow quick status updates.
*   **Frontend:** Implement a drag-and-drop interface using a library like `dnd-kit` or `react-beautiful-dnd`.
*   **Design:** Create a Kanban view inside the Projects page.

## Phase 2: Leave Management & Approvals (HR)
**Goal:** Build a fully functional HR time-off system.
*   **Backend:** Create `LeaveRequest` entity with statuses (`PENDING`, `APPROVED`, `REJECTED`). Build APIs for employees to submit requests and managers to approve them.
*   **Frontend:** Build a "Request Time Off" form for employees. Build an "Approvals" dashboard for managers.
*   **Design:** Add a calendar view to easily see who is off on which days.

## Phase 3: Analytics & Charts Dashboard
**Goal:** Make the home page look premium with live data visualizations.
*   **Backend:** Create an Analytics Service that aggregates data (e.g., tasks completed per week, leave taken per department).
*   **Frontend:** Integrate `Recharts` to display beautiful bar charts and pie charts on the main Dashboard.
*   **Design:** Implement glassmorphism effects and animations for the charts.

## Phase 4: Advanced User Profiles & Avatars
**Goal:** Personalize the app for each user.
*   **Backend / Supabase:** Configure a Supabase Storage bucket for profile pictures.
*   **Frontend:** Create an image upload component in the Settings page. Update the navbar and UI to display user avatars instead of just names.

## Phase 5: Real-time Notifications
**Goal:** Bring the app to life with instant alerts.
*   **Backend:** Ensure activity logs trigger database events.
*   **Frontend:** Use Supabase's real-time WebSockets to listen for inserts on the `notifications` or `activity_logs` table.
*   **Design:** Build a notification bell dropdown that lights up and plays a subtle sound when a new notification arrives.
