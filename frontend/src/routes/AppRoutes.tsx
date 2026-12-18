import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { AppLayout } from '../components/layout/AppLayout';
import { Spinner } from '../components/ui/Spinner';

// Lazy loaded page components for fast initial load
const LoginPage = lazy(() => import('../pages/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));
const WelcomePage = lazy(() => import('../pages/welcome/WelcomePage').then(m => ({ default: m.WelcomePage })));
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ProjectsPage = lazy(() => import('../pages/projects/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailsPage = lazy(() => import('../pages/projects/ProjectDetailsPage').then(m => ({ default: m.ProjectDetailsPage })));
const TasksPage = lazy(() => import('../pages/tasks/TasksPage').then(m => ({ default: m.TasksPage })));
const LeavePage = lazy(() => import('../pages/leave/LeavePage').then(m => ({ default: m.LeavePage })));
const ApprovalsPage = lazy(() => import('../pages/approvals/ApprovalsPage').then(m => ({ default: m.ApprovalsPage })));
const AnalyticsPage = lazy(() => import('../pages/analytics/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const ProfilePage = lazy(() => import('../pages/profile/ProfilePage').then(m => ({ default: m.ProfilePage })));
const EmployeesPage = lazy(() => import('../pages/employees/EmployeesPage').then(m => ({ default: m.EmployeesPage })));
const DepartmentsPage = lazy(() => import('../pages/departments/DepartmentsPage').then(m => ({ default: m.DepartmentsPage })));
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const IntegrationsPage = lazy(() => import('../pages/integrations/IntegrationsPage').then(m => ({ default: m.IntegrationsPage })));
const TimesheetPage = lazy(() => import('../pages/timesheet/TimesheetPage').then(m => ({ default: m.TimesheetPage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <Spinner size="lg" />
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected Main Application Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/leave" element={<LeavePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/timesheet" element={<TimesheetPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Manager & Admin Routes */}
            <Route element={<RoleRoute allowedRoles={['ADMIN', 'MANAGER']} />}>
              <Route path="/approvals" element={<ApprovalsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Route>

            {/* Admin Only Routes */}
            <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
            </Route>
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};
